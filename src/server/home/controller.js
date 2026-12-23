/**
 * Redirect the application root to the manage-certification landing page.
 */
export const homeController = {
  handler(_request, h) {
    return h.redirect('/manage-certification')
  }
}
