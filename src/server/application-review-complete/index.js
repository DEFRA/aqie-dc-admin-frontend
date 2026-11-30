import Joi from 'joi'
import { applicationReviewBasePaths } from '../common/helpers/application-review-paths.js'
import { applicationReviewCompleteController } from './controller.js'

/**
 * Sets up the route used in the application review complete page.
 * This route is registered in src/server/router.js.
 */

const routeValidation = {
  params: Joi.object({
    applicationId: Joi.string()
      .required()
      .trim()
      .min(1)
      .max(64)
      .pattern(/^[A-Za-z0-9-]+$/)
  })
}

export const applicationReviewComplete = {
  plugin: {
    name: 'applicationReviewComplete',
    register(server) {
      server.route(
        applicationReviewBasePaths.map((basePath) => ({
          method: 'GET',
          path: `${basePath}/{applicationId}/application-review-complete`,
          options: {
            validate: routeValidation
          },
          ...applicationReviewCompleteController
        }))
      )
    }
  }
}
