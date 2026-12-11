import inert from '@hapi/inert'

import { home } from './home/index.js'
import { about } from './about/index.js'
import { health } from './health/index.js'
import { manageCertification } from './manage-certification/index.js'
import { applianceRecords } from './appliance-records/index.js'
import { applianceApplications } from './appliance-applications/index.js'
import { fuelApplications } from './fuel-applications/index.js'
import { reviewApplianceApplication } from './review-appliance-application/index.js'
import { finishApplicationReview } from './finish-application-review/index.js'
import { applicationReviewComplete } from './application-review-complete/index.js'
import { incompleteApplicationReview } from './incomplete-application-review/index.js'
import { reviewAppliance } from './review-appliance/index.js'
import { conformityMark } from './conformity-mark/index.js'
import { technicalDrawings } from './technical-drawings/index.js'
import { additionalConditions } from './additional-conditions/index.js'
import { checkPermittedFuels } from './check-permitted-fuels/index.js'
import { nominalOutput } from './nominal-output/index.js'
import { multifuelAppliance } from './multifuel-appliance/index.js'
import { checkApplianceDetails } from './appliance-details/index.js'
import { modelName } from './model-name/index.js'
import { modelNumber } from './model-number/index.js'
import { applianceType } from './appliance-type/index.js'
import { otherApplianceType } from './other-appliance-type/index.js'
import { variantAppliance } from './variant-appliance/index.js'
import { approvalStatus } from './approval-status/index.js'
import { applianceRecord } from './appliance-record/index.js'
import { fuelRecord } from './fuel-record/index.js'
import { fuelTestResults } from './fuel-record/test-results/index.js'
import { fuelApplicationDetails } from './fuel-record/application-details/index.js'
import { changeDisplayStatus } from './change-display-status/index.js'
import { serveStaticFiles } from './common/helpers/serve-static-files.js'
import { azureAuth } from './plugins/azure-auth.js'
import { instructionManual } from './instruction-manual/index.js'
import { testReports } from './test-reports/index.js'
import { testResults } from './test-results/index.js'
import { reviewFuelApplication } from './review-fuel-application/index.js'
import { fuelDetails } from './fuel-details/index.js'
import { fuelAppearance } from './fuel-appearance/index.js'
import { fuelDescription } from './fuel-description/index.js'
import { brandName } from './brand-name/index.js'
import { additionalBrandNames } from './additional-brand-names/index.js'
import { originalManufacturer } from './original-manufacturer/index.js'
import { originalBrand } from './original-brand/index.js'
import { fuelChanges } from './fuel-changes/index.js'
import { reviewFuel } from './review-fuel/index.js'
import { manufacturerLetter } from './manufacturer-letter/index.js'
import { fuelWeight } from './fuel-weight/index.js'
import { fuelComposition } from './fuel-composition/index.js'
import { sulphurContent } from './sulphur-content/index.js'
import { manufacturingProcess } from './manufacturing-process/index.js'
import { qualityControl } from './quality-control/index.js'
import { fuelRecords } from './fuel-records/index.js'
import { fuelLegacyComments } from './fuel-record/legacy-comments/index.js'

export const router = {
  plugin: {
    name: 'router',
    async register(server) {
      await server.register([inert])

      // Health-check route. Used by platform to check if service is running, do not remove!
      await server.register([health])

      // Application specific routes, add your own routes here
      await server.register([
        home,
        about,
        azureAuth,
        manageCertification,
        applianceRecords,
        applianceApplications,
        fuelApplications,
        reviewApplianceApplication,
        finishApplicationReview,
        applicationReviewComplete,
        incompleteApplicationReview,
        reviewAppliance,
        checkApplianceDetails,
        checkPermittedFuels,
        nominalOutput,
        multifuelAppliance,
        modelName,
        modelNumber,
        applianceType,
        otherApplianceType,
        variantAppliance,
        approvalStatus,
        conformityMark,
        technicalDrawings,
        additionalConditions,
        applianceRecord,
        fuelRecord,
        fuelTestResults,
        fuelApplicationDetails,
        changeDisplayStatus,
        instructionManual,
        testReports,
        testResults,
        reviewFuel,
        reviewFuelApplication,
        fuelDetails,
        fuelDescription,
        brandName,
        additionalBrandNames,
        originalManufacturer,
        originalBrand,
        fuelChanges,
        manufacturerLetter,
        fuelAppearance,
        fuelWeight,
        fuelComposition,
        sulphurContent,
        manufacturingProcess,
        qualityControl,
        fuelRecords,
        fuelLegacyComments
      ])

      // Static assets
      await server.register([serveStaticFiles])
    }
  }
}
