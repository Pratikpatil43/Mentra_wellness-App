// config/firebase.js

const admin = require("firebase-admin");

// Direct service account object
const serviceAccount = {
  "type": "service_account",
  "project_id": "metra-wellness-app",
  "private_key_id": "c844bddb795ea831b27f7ad2bd01060c60a96fb7",
  "private_key": `-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDnDpxtzTBe3xQl\nD1k5Z5NrPkAUe+rNA+ySNgz0uNuK0l4eF5pczoS6L58LWgwPDBATJD387D16r1kT\n4F+4ZPtwo6sQ1Saumq/BHSaYpe9N3JXYgRdLD+LWhw4hlkBKrd0IYEzj3yWYAoWI\nSj6dH5NNMlgzq533ocFRUxG4iPc2TwMK5e5vCbFxZCElbyM2WuuYmbRzjvMUtus1\nnMCZGi2u2Ofukz/UI7KSsCWY0zsMow/8HrJForcuqSepgViicc4JYzcQahyZMbAD\nspF746F5XR8EvMZcf5utCFSuiqJ91iW2x+m1hsRWRaHWKP1rmWct1P3nx5IBReTm\n6XnTAz0dAgMBAAECggEAEgZ7eqKeyumHs0pxJGYDQ9yj3ohtejGVRsstRvj8gf+r\nJ8xuMB5Mww+mNM1nrAbXYpiAHRduLM0gKGMayvi8/hd7Z9rd45I3jHVSbQDI9fla\nJH1E2W5Z8ApL0AZeNqIKRwLoP+cV+J4w8T+r7QSpFt6+Fcdy9+SB5dVfe3BBkbyb\nS2WBRL3oZP/n/Bo4AH1sY4XxyUDNwqiMt/8r4TNLPYxSgZVXYqYmp3qhGF99Vgk2\nxBKj3eme2nSxtcD+p0GkS7MFh/dH5ew2dqLtXRZxMf9pvX0Sb/5iEU3/X0lDAe6L\n9vm5P7EZ68rgnov95vUvpkyeDUrVXAkLEshYl+Da2wKBgQD3n+vDx4jJyhqxvZKv\n6n0679x8lXamxm5bk6BFepKqwAcrLezKkn5E9AWprNJAgnSVwGUiHpRfrwREonqj\nJ2Rmzvr4+bRNiq882bvcVqv9XPHBDvJ8jMqUj7DjMyGJwTSZcQ4EbHvjcyrDfJpK\n1CpzkIBq0sRCC+AsBOjmHmtetwKBgQDu3zzttcey8qyfVB9wz/fSylxDuDYespnZ\nHX4qwY7f+nuXfn+fzXVvQrh+zk6najvGvjh6IOcjOaq8o+tvReRNUbRdUukRlht7\n1r2SNbcwUu08PKkepsrzc8Lz5hnYDMhZMsy8fcuSk2bBk91v++1hqs5lSpM1vN3a\nYRj1O7fuywKBgGL/a4mNB1HtW/i9Wpy7+a8LYDHqq1IHuO0huwyr8WEUfokzxhxC\nrvqwOGdacYBa53NLRON8KEOMu/8YmkEKKai0jT/mzL/Hd0GzpthzSjVz6C8P48AJ\npZ/5RnW+5mSlenrx6PG50VngnDMlaKYL5qDnH4AVnWLuToQqvlXpyXFHAoGAQWVQ\ncuuvTmhtpfkL2oC1IjpQZCHMfz76K5yNa/stuFgE+gahvggrvFgR1nV4xxCoaNKu\n95CGdvhUq+xcikwiIqDZtir6r9vejlrN73dRPaOWW0VoL4IOUfRBTTCTprhpKTJl\nJr1xvCEqophuqTfZV0HB2608/BtGyYCHqqu8wV0CgYEAp7ot/oM6L38231bqFt5B\nc/FfMyoBmfEUkCPieNVkNfTmodBVt7FdQSmMWNOQMLo16HTHZhlHq9blFwjUkijN\nhfXzeUAd8InVqMGNTYkUOqooo0D60XOwOJcK2vMx9c4Sh0k3W/8VETNcO2jXI7Ra\nidSZU5GjTmDxyH6i9k8+td0=\n-----END PRIVATE KEY-----\n`,
  "client_email": "firebase-adminsdk-fbsvc@metra-wellness-app.iam.gserviceaccount.com",
  "client_id": "102069569409146705805",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40metra-wellness-app.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
}


// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://metra-wellness-app.firebaseio.com"
});

// Firestore instance
const db = admin.firestore();

// Firebase Auth instance
const auth = admin.auth();

module.exports = { db, auth };
