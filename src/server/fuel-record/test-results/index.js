import Joi from 'joi'
import { fuelTestResultsController } from './controller.js'

const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

export const fuelTestResults = {
  plugin: {
    name: 'fuelTestResults',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/test-results',
          ...fuelTestResultsController,
          options: {
            validate: { params: paramsSchema }
          }
        }
      ])
    }
  }
}
