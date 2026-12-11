const decisionText = (noun, count) =>
  `You must make a final decision on the ${count === 1 ? noun : `${noun}s`} before completing your review.`

const journeys = {
  appliance: {
    getIntroText: (count) => decisionText('appliance', count),
    returnLinkText: 'Return to application review',
    getReturnLink: (applicationId) =>
      `/review-appliance-application/${applicationId}`
  },
  fuel: {
    getIntroText: (count) => decisionText('fuel', count),
    returnLinkText: 'Return to fuel review',
    getReturnLink: (applicationId) =>
      `/review-fuel-application/${applicationId}`
  }
}

export const content = {
  en: {
    heading: 'Review is not complete',
    pageTitle: 'Review is not complete',
    errors: {
      generic: 'Sorry, there is a problem with the service'
    }
  }
}

export function getIncompleteApplicationReviewPageContent(applicationType) {
  const journeyContent = journeys[applicationType]

  if (!journeyContent) {
    throw new Error(
      `Unsupported application type for incomplete review page: ${applicationType}`
    )
  }

  return {
    ...content.en,
    ...journeyContent
  }
}
