import Joi from 'joi'
import {
  changeDisplayStatusController,
  changeDisplayStatusSubmitController
} from './controller.js'

const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

const payloadSchema = Joi.object({
  isVisibleToPublic: Joi.string().valid('true', 'false').optional()
})

export const fuelChangeDisplayStatus = {
  plugin: {
    name: 'fuelChangeDisplayStatus',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/change-display-status',
          ...changeDisplayStatusController,
          options: { validate: { params: paramsSchema } }
        },
        {
          method: 'POST',
          path: '/fuel-record/{fuelId}/change-display-status',
          ...changeDisplayStatusSubmitController,
          options: {
            validate: { params: paramsSchema, payload: payloadSchema }
          }
        }
      ])
    }
  }
}
