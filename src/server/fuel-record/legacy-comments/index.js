import Joi from 'joi'
import { fuelLegacyCommentsController } from './controller.js'

const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

export const fuelLegacyComments = {
  plugin: {
    name: 'fuelLegacyComments',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/legacy-comments',
          ...fuelLegacyCommentsController,
          options: {
            validate: { params: paramsSchema }
          }
        }
      ])
    }
  }
}
