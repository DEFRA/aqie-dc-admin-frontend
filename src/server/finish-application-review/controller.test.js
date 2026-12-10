import { beforeEach, vi } from 'vitest'
import { createServer } from '../server.js'
import { statusCodes } from '../common/constants/status-codes.js'
import {
  handleFinishApplicationReviewRequest,
  handleFinishApplicationReviewSubmitRequest
} from './controller.js'
import {
  finishApplicationReviewContent,
  getFinishApplicationReviewPageContent
} from './content.js'

const applianceContent = getFinishApplicationReviewPageContent('appliance')
const fuelContent = getFinishApplicationReviewPageContent('fuel')

const { getApplicationWithTechStatusMock, completeApplicationMock } =
  vi.hoisted(() => ({
    getApplicationWithTechStatusMock: vi.fn(),
    completeApplicationMock: vi.fn()
  }))

vi.mock('./application-data.js', () => ({
  getApplicationWithTechStatus: getApplicationWithTechStatusMock,
  completeApplication: completeApplicationMock
}))

const baseApplication = {
  id: 'app-1',
  type: 'appliance',
  applicationReviewComplete: true,
  linkedItems: {
    accepted: [],
    rejected: []
  }
}

describe('#Complete application appliances Controller', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  beforeEach(() => {
    getApplicationWithTechStatusMock.mockReset()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  test('renders the complete application page when there are no pending reviews', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: baseApplication
    })

    const { result, statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toContain('Finish application review')
  })

  test('redirects to the incomplete page when there are pending reviews', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        applicationReviewComplete: false
      }
    })

    const { statusCode, headers } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(302)
    expect(headers.location).toBe(
      '/review-appliance-application/app-1/incomplete-application-review?type=appliance'
    )
  })

  test('renders error view when getApplicationWithTechStatus throws error', async () => {
    getApplicationWithTechStatusMock.mockRejectedValue(
      new Error('backend down')
    )

    const { statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.internalServerError)
  })

  test('renders error view when backend returns unsupported application type', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        type: 'unsupported'
      }
    })

    const { statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.internalServerError)
  })

  test('renders the unsuitable appliance section without its heading when only rejected appliances exist', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: {
          accepted: [],
          rejected: [{ name: 'Rejected Stove' }]
        }
      }
    })

    const { result, statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).not.toContain(applianceContent.unsuitableItemsHeading)
    expect(result).toContain(applianceContent.unsuitableIntro(1))
    expect(result).toContain('Rejected Stove')
    expect(result).toContain(applianceContent.contactApplicantText)
    expect(result).toContain(applianceContent.finishReviewButton)
    expect(result).not.toContain(applianceContent.suitableIntro(1))
  })

  test('renders the suitable appliance section without its heading when only accepted appliances exist', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: {
          accepted: [{ name: 'Accepted Stove' }],
          rejected: []
        }
      }
    })

    const { result, statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).not.toContain(applianceContent.suitableItemsHeading)
    expect(result).toContain(applianceContent.suitableIntro(1))
    expect(result).toContain('Accepted Stove')
    expect(result).toContain(applianceContent.approvalIntro(1))
    expect(result).toContain(applianceContent.submitForApprovalButton)
    expect(result).not.toContain(applianceContent.unsuitableIntro(1))
  })

  test('renders both sections with headings and only the submit for approval button when both accepted and rejected appliances exist', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: {
          accepted: [{ name: 'Accepted Stove' }],
          rejected: [{ name: 'Rejected Stove' }]
        }
      }
    })

    const { result, statusCode } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toContain(applianceContent.unsuitableItemsHeading)
    expect(result).toContain(applianceContent.suitableItemsHeading)
    expect(result).toContain('Rejected Stove')
    expect(result).toContain('Accepted Stove')
    expect(result).toContain(applianceContent.submitForApprovalButton)
    expect(result).not.toContain(applianceContent.finishReviewButton)
  })

  test('uses plural wording when several appliances are accepted', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: {
          accepted: [{ name: 'Model X' }, { name: 'Beta 2000' }],
          rejected: []
        }
      }
    })

    const { result } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(result).toContain(applianceContent.suitableIntro(2))
    expect(result).toContain('the following appliances are considered')
    expect(result).toContain('These appliances can now be submitted')
  })

  test('uses plural wording when several appliances are rejected', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: {
          accepted: [],
          rejected: [{ name: 'Model X' }, { name: 'Beta 2000' }]
        }
      }
    })

    const { result } = await server.inject({
      method: 'GET',
      url: '/review-appliance-application/app-1/finish-application-review'
    })

    expect(result).toContain('the following appliances are not considered')
  })

  test('renders fuel content and return link when application type is fuel', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        type: 'fuel',
        linkedItems: {
          accepted: [{ name: 'Kings Starterlog' }],
          rejected: []
        }
      }
    })

    const { result, statusCode } = await server.inject({
      method: 'GET',
      url: '/review-fuel-application/app-1/finish-application-review'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toContain(
      'action="/review-fuel-application/app-1/finish-application-review"'
    )
    expect(result).toContain(fuelContent.suitableIntro(1))
    expect(result).toContain(fuelContent.approvalIntro(1))
    expect(result).toContain('Kings Starterlog')
    expect(result).toContain('href="/review-fuel-application/app-1"')
  })
})

describe('#handleFinishApplicationReviewRequest (unit)', () => {
  beforeEach(() => {
    getApplicationWithTechStatusMock.mockReset()
  })

  test('redirects when the application review is not complete', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        applicationReviewComplete: false
      }
    })

    const redirect = vi.fn().mockReturnValue('redirected')
    const h = { redirect, view: vi.fn() }

    const result = await handleFinishApplicationReviewRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(redirect).toHaveBeenCalledWith(
      '/review-appliance-application/app-1/incomplete-application-review?type=appliance'
    )
    expect(h.view).not.toHaveBeenCalled()
    expect(result).toBe('redirected')
  })

  test('renders view with containsBoth true when both accepted and rejected appliances exist', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: { accepted: ['a1'], rejected: ['a2'] }
      }
    })

    const view = vi.fn().mockReturnValue('rendered')
    const h = { view, redirect: vi.fn() }

    await handleFinishApplicationReviewRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(view).toHaveBeenCalledWith(
      'finish-application-review/index',
      expect.objectContaining({
        applicationId: 'app-1',
        containsBoth: true
      })
    )
  })

  test('renders view with containsBoth false when only accepted appliances exist', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: {
        ...baseApplication,
        linkedItems: { accepted: ['a1'], rejected: [] }
      }
    })

    const view = vi.fn().mockReturnValue('rendered')
    const h = { view, redirect: vi.fn() }

    await handleFinishApplicationReviewRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(view).toHaveBeenCalledWith(
      'finish-application-review/index',
      expect.objectContaining({
        containsBoth: false
      })
    )
  })

  test('passes the content copy through the view model', async () => {
    getApplicationWithTechStatusMock.mockResolvedValue({
      data: baseApplication
    })

    const view = vi.fn().mockReturnValue('rendered')
    const h = { view, redirect: vi.fn() }

    await handleFinishApplicationReviewRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(view).toHaveBeenCalledWith(
      'finish-application-review/index',
      expect.objectContaining({
        content: expect.objectContaining({
          unsuitableItemsHeading: 'Unsuitable appliances',
          finishReviewButton: 'Finish review',
          submitForApprovalButton: 'Submit for approval'
        })
      })
    )
  })

  test('renders error view when getApplicationWithTechStatus throws', async () => {
    getApplicationWithTechStatusMock.mockRejectedValue(
      new Error('backend down')
    )

    const code = vi.fn().mockReturnValue('rendered')
    const view = vi.fn().mockReturnValue({ code })
    const h = { view, redirect: vi.fn() }

    await handleFinishApplicationReviewRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(view).toHaveBeenCalledWith(
      'error/index',
      expect.objectContaining({
        message: finishApplicationReviewContent.en.errors.generic
      })
    )
    expect(code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})

describe('#handleFinishApplicationReviewSubmitRequest (unit)', () => {
  beforeEach(() => {
    completeApplicationMock.mockReset()
  })

  function toolkit() {
    const code = vi.fn().mockReturnValue('rendered')
    const view = vi.fn().mockReturnValue({ code })
    return { view, redirect: vi.fn(), code }
  }

  test('passes the signed-in reviewer to the backend and redirects on success', async () => {
    completeApplicationMock.mockResolvedValue({ success: true })
    const h = toolkit()

    await handleFinishApplicationReviewSubmitRequest(
      {
        params: { applicationId: 'app-1' },
        auth: {
          credentials: {
            user: { name: 'A Reviewer', email: 'a@defra.gov.uk' }
          }
        }
      },
      h
    )

    expect(completeApplicationMock).toHaveBeenCalledWith('app-1', {
      name: 'A Reviewer',
      email: 'a@defra.gov.uk'
    })
    expect(h.redirect).toHaveBeenCalledWith(
      '/review-appliance-application/app-1/application-review-complete'
    )
  })

  test('falls back to an unknown reviewer when nobody is signed in', async () => {
    completeApplicationMock.mockResolvedValue({ success: true })
    const h = toolkit()

    await handleFinishApplicationReviewSubmitRequest(
      { params: { applicationId: 'app-1' } },
      h
    )

    expect(completeApplicationMock).toHaveBeenCalledWith('app-1', {
      name: 'Unknown reviewer',
      email: 'unknown-reviewer@unknown.gov.uk'
    })
    expect(h.redirect).toHaveBeenCalledWith(
      '/review-appliance-application/app-1/application-review-complete'
    )
  })

  test('redirects to the incomplete review page when the backend refuses with a conflict', async () => {
    const conflict = new Error('Backend PATCH failed: 409')
    conflict.status = statusCodes.conflict
    completeApplicationMock.mockRejectedValue(conflict)
    const h = toolkit()

    await handleFinishApplicationReviewSubmitRequest(
      {
        params: { applicationId: 'app-1' },
        auth: {
          credentials: {
            user: { name: 'A Reviewer', email: 'a@defra.gov.uk' }
          }
        }
      },
      h
    )

    expect(h.redirect).toHaveBeenCalledWith(
      '/review-appliance-application/app-1/incomplete-application-review'
    )
    expect(h.view).not.toHaveBeenCalled()
  })

  test('renders the error view on any other backend failure', async () => {
    completeApplicationMock.mockRejectedValue(new Error('backend down'))
    const h = toolkit()

    await handleFinishApplicationReviewSubmitRequest(
      {
        params: { applicationId: 'app-1' },
        auth: {
          credentials: {
            user: { name: 'A Reviewer', email: 'a@defra.gov.uk' }
          }
        }
      },
      h
    )

    expect(h.view).toHaveBeenCalledWith('error/index', {
      message: finishApplicationReviewContent.en.errors.generic
    })
    expect(h.code).toHaveBeenCalledWith(statusCodes.internalServerError)
  })
})

describe('fuel journey submit redirect', () => {
  test('redirects to the fuel review complete page', async () => {
    completeApplicationMock.mockResolvedValue({ success: true })
    const h = { redirect: vi.fn() }

    await handleFinishApplicationReviewSubmitRequest(
      {
        params: { applicationId: 'app-1' },
        path: '/review-fuel-application/app-1/finish-application-review'
      },
      h
    )

    expect(h.redirect).toHaveBeenCalledWith(
      '/review-fuel-application/app-1/application-review-complete'
    )
  })
})
