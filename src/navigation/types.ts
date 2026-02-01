import type { JobFormState } from '../types'

export type AuthStackParamList = {
  Login: undefined
  CompanySetup: undefined
}

export type AppStackParamList = {
  CompanySetup: undefined
  Dashboard: undefined
  JobsSearch: undefined
  JobDetail: { jobId: string }
  NewJob:
    | {
        draftJobForm?: JobFormState
        selectClientId?: string
        selectFieldId?: string
        selectServiceId?: string
      }
    | undefined
  Clients: { editClientId?: string } | undefined
  NewClient:
    | {
        returnTo?: 'NewJob'
        draftJobForm?: JobFormState
      }
    | undefined
  Fields: { editFieldId?: string } | undefined
  NewField:
    | {
        returnTo?: 'NewJob'
        selectClientId?: string
        draftJobForm?: JobFormState
      }
    | undefined
  Services: { editServiceId?: string } | undefined
  NewService:
    | {
        returnTo?: 'NewJob'
        draftJobForm?: JobFormState
      }
    | undefined
  Pilots: undefined
  NewPilot:
    | {
        returnTo?: 'JobDetail'
        selectRunId?: string
        jobId?: string
      }
    | undefined
  Products: undefined
  NewProduct:
    | {
        returnTo?: 'JobDetail'
        selectRunId?: string
        jobId?: string
      }
    | undefined
}
