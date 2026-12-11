import { onTrainsAgain, trainsAgain } from './trains-again'

test('whoever is listening hears Trains pressed again', () => {
  const heard = jest.fn()
  const stop = onTrainsAgain(heard)
  trainsAgain()
  expect(heard).toHaveBeenCalledTimes(1)
  stop()
  trainsAgain()
  expect(heard).toHaveBeenCalledTimes(1)
})

test('with nobody listening nothing happens', () => expect(() => trainsAgain()).not.toThrow())
