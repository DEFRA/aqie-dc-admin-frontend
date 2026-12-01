import Joi from 'joi'
import { applicationReviewBasePaths } from '../common/helpers/application-review-paths.js'
import { incompleteApplicationReviewController } from './controller.js'

/**
 * Sets up the route for the incomplete application review page.
 * This route is registered in src/server/router.js.
 */

export const incompleteApplicationReview = {
  plugin: {
    name: 'incompleteApplicationReview',
    register(server) {
      server.route(
        applicationReviewBasePaths.map((basePath) => ({
          method: 'GET',
          path: `${basePath}/{applicationId}/incomplete-application-review`,
          options: {
            validate: {
              params: Joi.object({
                applicationId: Joi.string()
                  .required()
                  .trim()
                  .min(1)
                  .max(64)
                  .pattern(/^[A-Za-z0-9-]+$/)
              }),
              query: Joi.object({
                type: Joi.string().valid('appliance', 'fuel').optional()
              })
            }
          },
          ...incompleteApplicationReviewController
        }))
      )
    }
  }
}
