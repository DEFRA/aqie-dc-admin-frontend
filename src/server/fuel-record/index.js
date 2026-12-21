import Joi from 'joi'
import { fuelRecordController } from './controller.js'
import { actionHistory } from './action-history/index.js'
import { fuelChangeDisplayStatus } from './change-display-status/index.js'
import { fuelRecordDetails } from './fuel-details/index.js'

/**
 * Route: GET /fuel-record/{fuelId}
 * Shows a single (non-legacy) fuel record for pending, live or hidden fuels.
 */
const fuelIdSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

export const fuelRecord = {
  plugin: {
    name: 'fuelRecord',
    async register(server) {
      await server.register([
        actionHistory,
        fuelChangeDisplayStatus,
        fuelRecordDetails
      ])

      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}',
          ...fuelRecordController,
          options: {
            validate: { params: fuelIdSchema }
          }
        }
      ])
    }
  }
}
