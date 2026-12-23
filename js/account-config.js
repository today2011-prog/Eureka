/* Which Firebase project handles sign-in. If this is null the app has no sign-in button and works as before.
   These values are public by design: they only say which project to talk to. What protects each student's
   progress is firestore.rules, together with the list of allowed domains in the Firebase console. */
window.Eureka = {
  firebase: {
    apiKey: 'AIzaSyC_7aoYB6RqyW2v2RQ3-DSBzYZPoTZxyME',
    authDomain: 'eureka-80adb.firebaseapp.com',
    projectId: 'eureka-80adb',
    appId: '1:520327345884:web:6a2502217e2dbfb801a619',
  },
};
