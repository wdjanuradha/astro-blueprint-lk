/**
 * Report Access Control Hook
 * Open-access by default for 100% free static deployment.
 * A future payment gate or backend token validator can be integrated here
 * without refactoring the rest of the application.
 */
export function checkReportAccess(_reportContext = null) {
  return {
    unlocked: true,
    mode: "open_access"
  };
}
