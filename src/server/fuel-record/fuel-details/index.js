import Joi from 'joi'
import { fuelDetailsController } from './controller.js'

/**
 * Route: GET /fuel-record/{fuelId}/fuel-details
 * Read-only fuel details for manufacturer, rebrander and legacy records.
 */
const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

export const fuelRecordDetails = {
  plugin: {
    name: 'fuelRecordDetails',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/fuel-details',
          ...fuelDetailsController,
          options: {
            validate: { params: paramsSchema }
          }
        }
      ])
    }
  }
}
