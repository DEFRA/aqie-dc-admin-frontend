import Joi from 'joi'
import { actionHistoryController } from './controller.js'

const paramsSchema = Joi.object({
  fuelId: Joi.string()
    .required()
    .trim()
    .min(1)
    .max(64)
    .pattern(/^[A-Za-z0-9-]+$/)
})

const querySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1)
})

export const actionHistory = {
  plugin: {
    name: 'fuelActionHistory',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/action-history',
          ...actionHistoryController,
          options: {
            validate: { params: paramsSchema, query: querySchema }
          }
        }
      ])
    }
  }
}

