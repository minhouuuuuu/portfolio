import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'

export const metadata: Metadata = { title: 'Hero C, typeset' }

export default function HeroC() {
  return (
    <HeroShell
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
          two diacritics where it is darkest. Lit walls are set in white.
        </p>
        <p>
          Move the pointer across the sheet and the letters under it come loose, then drop back into place. Hold to
          press, as in A. <kbd>O</kbd> shows or hides the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
