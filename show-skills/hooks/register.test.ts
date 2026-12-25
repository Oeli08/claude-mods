import { expect, test } from 'claude-code/testing'

test('showSkills gruppiert und bleibt aus dem Kontext', async ($, on) => {
  on('session.usage', () => ({
    value: {
      context: {
        breakdown: {
          skills: {
            skillFrontmatter: [
              { name: 'lokal', source: 'projectSettings', tokens: 1 },
              { name: 'notizen-zu-spec', source: 'userSettings', tokens: 1 },
            ],
          },
        },
      },
    },
  }))

  const out = await $.command.run({ command: 'showSkills' })

  expect(out.text).toContain('Dieses Projekt (1): lokal')
  expect(out.text).toContain('Eigene (alle Projekte) (1): notizen-zu-spec')
  expect(out.isTextDisplayOnly).toBe(true)
})
