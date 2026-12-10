import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { TextInput } from 'react-native';

// React Native Web does not forward composition events on TextInput. Catch them
// on a layout-neutral DOM wrapper so Japanese IME text is committed only once.
export const AnswerInput = forwardRef<any, React.ComponentProps<typeof TextInput>>(function AnswerInput(props, ref) {
  const [draft, setDraft] = useState<string | null>(null);
  const composing = useRef(false);
  const pending = useRef<number | null>(null);
  const latestText = useRef('');
  const onChangeText = useRef(props.onChangeText);
  onChangeText.current = props.onChangeText;

  useEffect(() => () => {
    if (pending.current !== null) cancelAnimationFrame(pending.current);
  }, []);

  return (
    <div style={{ display: 'contents' }}
      onCompositionStart={() => { composing.current = true; }}
      onCompositionEnd={event => {
        composing.current = false;
        latestText.current = (event.target as HTMLInputElement).value;
        setDraft(latestText.current);
        if (pending.current !== null) cancelAnimationFrame(pending.current);
        // Browsers may send a final input event after compositionend.
        pending.current = requestAnimationFrame(() => {
          pending.current = null;
          setDraft(null);
          onChangeText.current?.(latestText.current);
        });
      }}
    >
      <TextInput {...props} ref={ref} value={draft ?? props.value}
        onChangeText={text => {
          if (composing.current || pending.current !== null) {
            latestText.current = text;
            setDraft(text);
          } else {
            onChangeText.current?.(text);
          }
        }}
      />
    </div>
  );
});
