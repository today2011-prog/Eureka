/* Runs real Python (CPython 3.14, via Pyodide) inside a background worker.
   Learner code can loop forever or crash without freezing the page. */
(function () {
  const E = window.Eureka;
  const CDN = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  const TIME_LIMIT = 6000;

  const BOOT = `
import sys, io, ast, json, builtins, traceback, linecache, warnings
warnings.simplefilter("ignore")

class _Sign(io.TextIOBase):
    def __init__(self): self.parts, self.size = [], 0
    def writable(self): return True
    def write(self, text):
        self.size += len(text)
        if self.size > 20000: raise RuntimeError("That is a lot of output! Eureka stopped the program after 20,000 characters.")
        self.parts.append(text)
        return len(text)

def _facts(tree):
    f = {"prints": 0, "maths": 0, "numbers": [], "strings": [], "names": [], "reads": [], "sets": [], "ops": []}
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and getattr(node.func, "id", "") == "print": f["prints"] += 1
        elif isinstance(node, ast.BinOp):
            f["maths"] += 1
            f["ops"].append(type(node.op).__name__)
        elif isinstance(node, ast.Constant):
            if isinstance(node.value, str): f["strings"].append(node.value)
            elif isinstance(node.value, (int, float)) and not isinstance(node.value, bool): f["numbers"].append(node.value)
        elif isinstance(node, ast.Name):
            f["names"].append(node.id)
            if isinstance(node.ctx, ast.Load): f["reads"].append(node.id)
        elif isinstance(node, (ast.Assign, ast.AugAssign)):
            used = [n.id for n in ast.walk(node.value) if isinstance(n, ast.Name)]
            for target in (node.targets if isinstance(node, ast.Assign) else [node.target]):
                for n in ast.walk(target):
                    if isinstance(n, ast.Name): f["sets"].append([n.id, used + ([n.id] if isinstance(node, ast.AugAssign) else [])])
    return f

def _run(src, stdin):
    sign, feed = _Sign(), iter(json.loads(stdin))
    result = {"error": None, "facts": None, "vars": {}}
    space = {"__name__": "__main__", "__builtins__": builtins}
    lines = [l + "\\n" for l in src.split("\\n")]
    linecache.cache["main.py"] = (len(src), None, lines, "main.py")
    def ask(prompt=""):
        try: answer = next(feed)
        except StopIteration: raise EOFError("input() asked for more than was typed") from None
        sign.write(f"{prompt}{answer}\\n")
        return answer
    old_out, old_err, old_input = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = sign
    builtins.input = ask
    try:
        result["facts"] = _facts(ast.parse(src, "main.py"))
        exec(compile(src, "main.py", "exec"), space)
    except BaseException as e:
        tb = e.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != "main.py": tb = tb.tb_next
        last = tb
        while last and last.tb_next and last.tb_next.tb_frame.f_code.co_filename == "main.py": last = last.tb_next
        syntax = isinstance(e, SyntaxError)
        result["error"] = {
            "type": type(e).__name__,
            "message": e.msg if syntax else str(e),
            "line": e.lineno if syntax else (last.tb_lineno if last else None),
            "syntax": syntax,
            "text": "".join(traceback.format_exception(type(e), e, tb)).rstrip(),
        }
    finally:
        sys.stdout, sys.stderr, builtins.input = old_out, old_err, old_input
    for name, value in space.items():
        if not name.startswith("__") and isinstance(value, (int, float, str, bool, list, tuple, dict, set, type(None))):
            try: result["vars"][name] = repr(value)[:200]
            except Exception: pass
    result["out"] = "".join(sign.parts)
    return json.dumps(result)
`;

  const WORKER = `
import { loadPyodide } from "${CDN}pyodide.mjs";
const ready = (async () => {
  const py = await loadPyodide({ indexURL: "${CDN}" });
  py.runPython(${JSON.stringify(BOOT)});
  const run = py.globals.get("_run");
  postMessage({ kind: "ready", version: py.runPython("import sys; sys.version.split()[0]") });
  return run;
})();
ready.catch(e => postMessage({ kind: "fail", message: String(e) }));
onmessage = async e => {
  const run = await ready;
  postMessage({ kind: "start", id: e.data.id });
  postMessage({ kind: "done", id: e.data.id, result: run(e.data.code, JSON.stringify(e.data.stdin || [])) });
};`;

  let worker = null, state = 'off', readyPromise = null, readyDone, readyFail, jobs = {}, nextId = 1;

  function start() {
    if (worker) return readyPromise;
    state = 'loading';
    readyPromise = new Promise((ok, no) => { readyDone = ok; readyFail = no; });
    readyPromise.catch(() => {});
    // Opened straight from the folder (file://), browsers refuse a blob module worker but accept a data: one
    const url = location.protocol === 'file:' ? 'data:text/javascript;charset=utf-8,' + encodeURIComponent(WORKER) : URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }));
    try { worker = new Worker(url, { type: 'module' }); }
    catch (e) { fail(String(e)); return readyPromise; }
    worker.onmessage = ({ data: m }) => {
      if (m.kind === 'ready') { state = 'ready'; Py.version = m.version; readyDone(); }
      else if (m.kind === 'fail') fail(m.message);
      else if (m.kind === 'start') {
        const job = jobs[m.id];
        if (job) job.timer = setTimeout(() => stop(m.id), TIME_LIMIT);
      } else if (m.kind === 'done') {
        const job = jobs[m.id]; delete jobs[m.id];
        if (job) { clearTimeout(job.timer); job.ok(JSON.parse(m.result)); }
      }
    };
    worker.onerror = e => fail(e.message || 'worker error');
    return readyPromise;
  }
  function kill() { if (worker) worker.terminate(); worker = null; state = 'off'; }
  function fail(message) {
    kill(); state = 'failed';
    readyFail(new Error(message));
    Object.values(jobs).forEach(j => j.no(new Error(message))); jobs = {};
  }
  function stop(id) {
    const job = jobs[id]; delete jobs[id];
    kill(); start();
    if (job) job.ok({ out: '', facts: null, error: { type: 'Timeout', message: 'The program was still running after 6 seconds, so Eureka stopped it.', line: null, syntax: false, text: 'Stopped: the program was still running after 6 seconds.' } });
  }

  const Py = (E.py = {
    version: null,
    get state() { return state; },
    warmUp() { start(); },
    ready() { return start(); },
    /* → { out, error: null | {type, message, line, syntax, text}, facts } */
    async run(code, stdin) {
      await start();
      return new Promise((ok, no) => {
        const id = nextId++;
        jobs[id] = { ok, no };
        worker.postMessage({ id, code, stdin });
      });
    },
  });
})();
