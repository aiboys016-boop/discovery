// Google sign-in remains unavailable until a real provider credential flow and backend validation are verified.
export async function promptGoogleSignIn() {
  return { error: 'Google sign-in is temporarily unavailable. Please use your account credentials.' };
}
