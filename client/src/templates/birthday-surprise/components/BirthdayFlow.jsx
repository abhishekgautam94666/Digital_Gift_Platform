import { useState } from 'react'
import PasswordScreen from './PasswordScreen.jsx'
import SurpriseScreen from './SurpriseScreen.jsx'
import NoScreen from './NoScreen.jsx'
import CollageScreen from './CollageScreen.jsx'
import LetterIntroScreen from './LetterIntroScreen.jsx'
import LetterScreen from './LetterScreen.jsx'
import PrettyGirlScreen from './PrettyGirlScreen.jsx'
import FinalScreen from './FinalScreen.jsx'
import BirthdayEffects from './BirthdayEffects.jsx'

// Flow: password -> surprise -> (no | collage) -> letterIntro -> letter -> pretty -> final
export default function BirthdayFlow({ data,
  yourName,
  recipientName, }) {
  const [step, setStep] = useState('password')

  const go = (id) => {
    setStep(id)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <BirthdayEffects run={step === 'collage'} />

      {step === 'password' && (
        <PasswordScreen data={data} onNext={() => go('surprise')} />
      )}

      {step === 'surprise' && (
        <SurpriseScreen
          data={data}
          onYes={() => go('collage')}
          onNo={() => go('no')}
        />
      )}

      {step === 'no' && (
        <NoScreen data={data} onBack={() => go('surprise')} />
      )}

      {step === 'collage' && (
        <CollageScreen data={data} onNext={() => go('letterIntro')} />
      )}

      {step === 'letterIntro' && (
        <LetterIntroScreen data={data} onOpen={() => go('letter')} />
      )}

      {step === 'letter' && (
        <LetterScreen data={data} onNext={() => go('pretty')} />
      )}

      {step === 'pretty' && (
        <PrettyGirlScreen
          data={data}
          recipientName={recipientName}
          onNext={() => go('final')}
        />
      )}

      {step === 'final' && (
        <FinalScreen
          data={data}
          yourName={yourName}
          onReplay={() => go('password')}
        />
      )}

      <div className="hint">{data.text.hint}</div>
    </>
  )
}