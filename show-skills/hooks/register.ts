import type { Register } from 'claude-code'

const GROUPS: [string, string[]][] = [
  ['Dieses Projekt', ['projectSettings', 'localSettings']],
  ['Eigene (alle Projekte)', ['userSettings']],
  ['Claude-Konto', ['syncedSkills']],
  ['Plugins', ['plugin']],
]

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'showSkills',
      description: 'Zeigt die verfügbaren Skills (ohne Tokens)',
    })

    return next(e)
  })

  on('command.run', { command: 'showSkills' }, async $ => {
    // "summary" schätzt lokal und schickt keine Anfrage.
    const { context } = await $.session.usage({ breakdown: 'summary' })
    const skills = context.breakdown?.skills?.skillFrontmatter
    const known = GROUPS.flatMap(([, sources]) => sources)
    const line = (title: string, list: { name: string }[]) =>
      `${title} (${list.length}): ${list.map(s => s.name).sort().join(', ') || 'keine'}`

    return {
      text: skills
        ? [
            ...GROUPS.map(([title, sources]) =>
              line(title, skills.filter(s => sources.includes(s.source))),
            ),
            line('Eingebaut und sonstige', skills.filter(s => !known.includes(s.source))),
          ].join('\n\n')
        : 'Die Skill-Liste ist gerade nicht verfügbar.',
      // Nur für dich sichtbar, geht in keine Anfrage an das Modell.
      isTextDisplayOnly: true,
    }
  })
}
