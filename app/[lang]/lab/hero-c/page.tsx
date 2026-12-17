import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'
import { englishOnly, toolRobots } from '@/lib/i18n/tools'

export const metadata: Metadata = { title: 'Hero C, typeset', robots: toolRobots }

export default async function HeroC({ params }: PageProps<'/[lang]/lab/hero-c'>) {
  await englishOnly(params)
  return (
    <HeroShell
      lang="en"
      variant="c"
      options={[
        {
          key: 'finish',
          label: 'Finish',
          initial: 'letterpress',
          values: [
            { value: 'letterpress', label: 'letterpress' },
            { value: 'blind', label: 'blind' },
          ],
        },
        {
          key: 'proof',
          label: 'Proof under the type',
          initial: '1',
          values: [
            { value: '1', label: 'proof on' },
            { value: '', label: 'off' },
          ],
        },
        {
          key: 'font',
          label: 'Display face',
          initial: 'fraunces',
          values: [
            { value: 'fraunces', label: 'Fraunces' },
            { value: 'newsreader', label: 'Newsreader' },
          ],
        },
      ]}
    >
      <ProtoNotes title="C. Typeset">
        <p>
          The same relief and the same lamp as A, set in type. Each cell takes the letter whose ink matches the tone
          underneath: a lone tone mark where the paper barely dips, a plain vowel in the shallow shadows, a vowel with
          two diacritics where it is darkest. Lit walls are set in white. A faint print of the name stays under the
          type so it can still be read; the stats panel turns it off.
        </p>
        <p>
          Move the pointer across the sheet and the letters under it come loose, then drop back into place. Hold to
          press, as in A. <kbd>O</kbd> or the stats button at the top shows the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
