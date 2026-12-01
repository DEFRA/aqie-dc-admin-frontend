const basePaths = {
  appliance: '/review-appliance-application',
  fuel: '/review-fuel-application'
}

/**
 * Journey-specific base path for the shared application review pages
 * (finish, incomplete, complete). Unknown types fall back to appliance.
 */
export const getApplicationReviewBasePath = (applicationType) =>
  basePaths[applicationType] ?? basePaths.appliance

export const applicationReviewBasePaths = Object.values(basePaths)
