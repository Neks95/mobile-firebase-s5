/**
 * Traduction centralisée des erreurs Firebase en messages clairs, en français.
 * Les détails techniques doivent rester dans les logs (console.error) côté appelant.
 */

const MESSAGES_AUTH: Record<string, string> = {
  "auth/invalid-credential":
    "Identifiants incorrects. Vérifiez votre email et votre mot de passe.",
  "auth/user-not-found": "Aucun compte ne correspond à cet email.",
  "auth/wrong-password": "Mot de passe incorrect.",
  "auth/email-already-in-use": "Cette adresse email est déjà utilisée.",
  "auth/invalid-email": "L'adresse email saisie est invalide.",
  "auth/weak-password":
    "Le mot de passe doit contenir au moins 6 caractères.",
  "auth/network-request-failed":
    "Connexion Internet indisponible. Vérifiez votre réseau puis réessayez.",
  "auth/too-many-requests":
    "Trop de tentatives. Patientez quelques instants avant de réessayer.",
  "auth/user-disabled":
    "Ce compte a été désactivé. Contactez un administrateur.",
  "auth/operation-not-allowed":
    "Cette méthode de connexion n'est pas autorisée.",
  "auth/requires-recent-login":
    "Pour des raisons de sécurité, veuillez vous reconnecter.",
  "auth/account-exists-with-different-credential":
    "Un compte existe déjà avec une autre méthode de connexion.",
};

function extraireCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

function estErreurReseau(error: unknown): boolean {
  const code = extraireCode(error).toLowerCase();
  const message = error instanceof Error ? error.message : String(error ?? "");
  const texte = `${code} ${message}`.toLowerCase();

  return (
    code.includes("network") ||
    code.includes("unavailable") ||
    texte.includes("failed to fetch") ||
    texte.includes("offline") ||
    texte.includes("timeout") ||
    texte.includes("net::err") ||
    texte.includes("internet")
  );
}

export function traduireErreur(
  error: unknown,
  fallback = "Une erreur est survenue. Veuillez réessayer."
): string {
  if (estErreurReseau(error)) {
    return "Connexion Internet indisponible. Vérifiez votre réseau puis réessayez.";
  }

  const code = extraireCode(error);

  if (code.startsWith("auth/") && MESSAGES_AUTH[code]) {
    return MESSAGES_AUTH[code];
  }

  if (code === "permission-denied" || code.includes("permission")) {
    return "Vous n'avez pas les droits nécessaires pour effectuer cette action.";
  }
  if (code === "unauthenticated") {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (code === "not-found") {
    return "L'élément demandé n'existe pas ou a été supprimé.";
  }
  if (code === "already-exists") {
    return "Cet élément existe déjà.";
  }
  if (code === "resource-exhausted") {
    return "Limite d'utilisation atteinte. Veuillez réessayer plus tard.";
  }
  if (code === "deadline-exceeded") {
    return "Le serveur met trop de temps à répondre. Veuillez réessayer.";
  }

  return fallback;
}
