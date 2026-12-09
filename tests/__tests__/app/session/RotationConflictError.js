import RotationConflictError from '../../../../app/session/RotationConflictError.js'

describe('RotationConflictError', () => {
  describe('super class', () => {
    test('to be instance of Error', () => {
      const received = RotationConflictError.prototype

      expect(received)
        .toBeInstanceOf(Error)
    })
  })
})

describe('RotationConflictError', () => {
  describe('.create()', () => {
    test('should be an instance of own class', () => {
      const received = RotationConflictError.create()

      expect(received)
        .toBeInstanceOf(RotationConflictError)
    })

    test('should carry a message naming the conflict', () => {
      const expected = 'The refresh token was spent or revoked before the rotation'

      const received = RotationConflictError.create()

      expect(received)
        .toHaveProperty('message', expected)
    })
  })
})
