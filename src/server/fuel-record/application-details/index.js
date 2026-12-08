import Joi from 'joi'
import { fuelApplicationDetailsController } from './controller.js'

/**
 * Sets up the route for the read-only application details page,
 * accessible from an individual fuel record.
 * Registered in src/server/router.js.
 */

const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

export const fuelApplicationDetails = {
  plugin: {
    name: 'fuelApplicationDetails',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/application-details',
          ...fuelApplicationDetailsController,
          options: {
            validate: { params: paramsSchema }
          }
        }
      ])
    }
  }
}
