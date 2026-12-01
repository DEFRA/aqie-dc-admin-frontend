import Joi from 'joi'
import { applicationReviewBasePaths } from '../common/helpers/application-review-paths.js'
import {
  finishApplicationReviewController,
  finishApplicationReviewSubmitController
} from './controller.js'

/**
 * Sets up the route used in the application completion page - checks whether the review is complete and redirects accordingly.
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

export const finishApplicationReview = {
  plugin: {
    name: 'finishApplicationReview',
    register(server) {
      server.route(
        applicationReviewBasePaths.flatMap((basePath) => [
          {
            method: 'GET',
            path: `${basePath}/{applicationId}/finish-application-review`,
            options: {
              validate: routeValidation
            },
            ...finishApplicationReviewController
          },
          {
            method: 'POST',
            path: `${basePath}/{applicationId}/finish-application-review`,
            options: {
              validate: routeValidation
            },
            ...finishApplicationReviewSubmitController
          }
        ])
      )
    }
  }
}
