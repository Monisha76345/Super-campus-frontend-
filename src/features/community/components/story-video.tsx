import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';

type StoryVideoProps = {
  uri: string;
  paused: boolean;
  /** Called once, when the video is ready, with its length in seconds (0 when unknown). */
  onReady: (durationSeconds: number) => void;
};

export function StoryVideo({ uri, paused, onReady }: StoryVideoProps) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
    instance.muted = false;
  });
  const hasReportedRef = useRef(false);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const reportReady = () => {
      if (hasReportedRef.current) return;
      hasReportedRef.current = true;
      onReadyRef.current(player.duration > 0 ? player.duration : 0);
    };
    if (player.status === 'readyToPlay') reportReady();
    const statusSub = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay' || status === 'error') reportReady();
    });
    return () => statusSub.remove();
  }, [player]);

  useEffect(() => {
    if (paused) player.pause();
    else player.play();
  }, [paused, player]);

  return <VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} />;
}

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: '100%',
  },
});
