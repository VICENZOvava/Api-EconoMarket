const { initializeApp, applicationDefault, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

function criarCredencial() {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    // Hospedagem (Vercel): credenciais vindas de variáveis de ambiente
    if (projectId && clientEmail && privateKey) {
        return cert({ projectId, clientEmail, privateKey });
    }

    // Local: arquivo apontado por GOOGLE_APPLICATION_CREDENTIALS
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        return applicationDefault();
    }

    return null;
}

function obterFirebaseAuth() {
    const credential = criarCredencial();

    if (!credential) {
        const error = new Error(
            "Firebase Admin não configurado. Configure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL e FIREBASE_PRIVATE_KEY no .env da API."
        );
        error.code = "FIREBASE_ADMIN_NOT_CONFIGURED";
        throw error;
    }

    const nomeApp = "economarket-auth";
    let app = getApps().find((item) => item.name === nomeApp);

    if (!app) {
        const opcoes = { credential };

        if (process.env.FIREBASE_PROJECT_ID) {
            opcoes.projectId = process.env.FIREBASE_PROJECT_ID;
        }

        app = initializeApp(opcoes, nomeApp);
    }

    return getAuth(app);
}

module.exports = {
    obterFirebaseAuth
};