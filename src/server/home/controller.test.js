import { createServer } from '../server.js'
import { statusCodes } from '../common/constants/status-codes.js'

describe('#homeController', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  test('Should redirect to the manage certification landing page', async () => {
    const { statusCode, headers } = await server.inject({
      method: 'GET',
      url: '/',
      auth: {
        strategy: 'session',
        credentials: {
          isAuthenticated: true,
          user: {
            id: '3',
            email: 'local.test@yopmail.com',
            name: 'John doe'
          }
        }
      }
    })

    expect(statusCode).toBe(statusCodes.found)
    expect(headers.location).toBe('/manage-certification')
  })
})
