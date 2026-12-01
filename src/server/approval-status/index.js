import Joi from 'joi'
import {
  approvalsStatusController,
  approvalsStatusDecisionController,
  fuelApprovalStatusController,
  fuelApprovalStatusDecisionController
} from './controller.js'

const idSchema = Joi.string()
  .required()
  .trim()
  .min(1)
  .max(64)
  .pattern(/^[A-Za-z0-9-]+$/)

const countrySchema = Joi.string()
  .required()
  .valid('england', 'scotland', 'wales', 'northern-ireland')

const applianceParamsSchema = Joi.object({
  applianceId: idSchema,
  country: countrySchema
})

const fuelParamsSchema = Joi.object({
  fuelId: idSchema,
  country: countrySchema
})

const payloadSchema = Joi.object({
  decision: Joi.string()
    .valid('yes', 'no', 'certified', 'uncertified')
    .optional()
})

export const approvalStatus = {
  plugin: {
    name: 'approvalStatus',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/appliance-record/{applianceId}/approval-status-{country}',
          ...approvalsStatusController,
          options: { validate: { params: applianceParamsSchema } }
        },
        {
          method: 'POST',
          path: '/appliance-record/{applianceId}/approval-status-{country}',
          ...approvalsStatusDecisionController,
          options: {
            validate: {
              params: applianceParamsSchema,
              payload: payloadSchema
            }
          }
        },
        {
          method: 'GET',
          path: '/fuel-record/{fuelId}/approval-status-{country}',
          ...fuelApprovalStatusController,
          options: { validate: { params: fuelParamsSchema } }
        },
        {
          method: 'POST',
          path: '/fuel-record/{fuelId}/approval-status-{country}',
          ...fuelApprovalStatusDecisionController,
          options: {
            validate: {
              params: fuelParamsSchema,
              payload: payloadSchema
            }
          }
        }
      ])
    }
  }
}
