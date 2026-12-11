/**
 * Content for the fuel public visibility confirmation page. The page template is shared
 * with the appliance flow (change-display-status/index.njk).
 */
const YES = 'Yes'
const NO = 'No'

export const changeDisplayStatusContent = {
  en: {
    pageTitle: 'Change display status',
    yes: YES,
    no: NO,
    confirm: 'Confirm',
    cancel: 'Cancel',
    defaultFuelName: 'fuel',
    errors: {
      generic: 'Sorry, there is a problem with the service',
      notFound: 'Fuel record not found',
      summaryTitle: 'There is a problem',
      selectionRequired: (isVisibleToPublic) =>
        isVisibleToPublic
          ? 'Select yes if you want this fuel to be hidden from the public list'
          : 'Select yes if you want this fuel to appear in the public list'
    },
    heading: (fuelName, isVisibleToPublic) =>
      isVisibleToPublic
        ? `Hide ${fuelName} from public list`
        : `Make ${fuelName} live on public list`,
    description: (isVisibleToPublic) =>
      isVisibleToPublic
        ? 'This fuel is currently appearing on the public list.'
        : 'This fuel is currently hidden from the public list.',
    question: (isVisibleToPublic) =>
      isVisibleToPublic
        ? 'Should this fuel be hidden from the public list?'
        : 'Should this fuel appear on the public list?',
    // Values are the resulting visibility: "Yes" always applies the change.
    visibilityItems: (isVisibleToPublic) => [
      { value: String(!isVisibleToPublic), text: YES },
      { value: String(isVisibleToPublic), text: NO }
    ]
  }
}
