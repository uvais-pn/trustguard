import assert from 'node:assert/strict'
import test from 'node:test'
import { capabilityMatrix } from '../lib/capability-matrix.ts'
import { judgeQuestions } from '../lib/judge-questions.ts'
import { businessModels, containsUnsupportedBusinessClaim, packaging, productDefinition } from '../lib/product-model.ts'

test('product definition uses decision-support positioning and bounded promise', () => {
  assert.equal(productDefinition.category, 'Scam-risk and digital-fraud decision-support system')
  assert.ok(productDefinition.corePromise.includes('VERIFY INDEPENDENTLY'))
  assert.ok(productDefinition.prohibitedClaims.includes('guaranteed scam detection'))
})

test('business models are labeled as unvalidated directions', () => {
  assert.ok(businessModels.every((model) => model.truth === 'HYPOTHESIS' || model.truth === 'FUTURE MODEL'))
  assert.ok(packaging.pilotRequirements.length > 0)
  assert.ok(packaging.productionFuture.length > 0)
})

test('business truth contract rejects fabricated evidence claims', () => {
  for (const claim of ['We have customers', 'We generate revenue', 'TRUSTGUARD is 95% accurate', 'TRUSTGUARD prevents fraud', '1,000 users use TRUSTGUARD']) assert.equal(containsUnsupportedBusinessClaim(claim), true)
  assert.equal(containsUnsupportedBusinessClaim('Individuals are a target user hypothesis.'), false)
})

test('judge business answers do not claim current traction or deployments', () => {
  const business = judgeQuestions.filter((question) => question.category === 'BUSINESS')
  assert.ok(business.length >= 10)
  assert.match(judgeQuestions.find((question) => question.id === 'traction')!.shortAnswer, /No verified traction/i)
  assert.match(judgeQuestions.find((question) => question.id === 'customers')!.shortAnswer, /No customers/i)
  assert.ok(business.every((question) => !/we have customers|we generate revenue|95% accurate/i.test(question.shortAnswer)))
})

test('business positioning does not contradict unsupported capabilities', () => {
  const unsupported = capabilityMatrix.filter((item) => item.status === 'NOT_SUPPORTED').map((item) => item.name)
  assert.ok(unsupported.includes('Trained ML scam classifier'))
  assert.ok(unsupported.includes('Network intrusion detection'))
  assert.match(judgeQuestions.find((question) => question.id === 'production')!.shortAnswer, /production|first/i)
})
