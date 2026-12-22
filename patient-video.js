const playPatientVideo = document.querySelector("[data-play-patient-video]");
const patientVideo = document.getElementById("patient-video");

if (playPatientVideo && patientVideo) {
  playPatientVideo.addEventListener("click", async () => {
    patientVideo.focus();
    try {
      await patientVideo.play();
    } catch {
      // The native video controls remain available if playback is blocked.
    }
  });
  playPatientVideo.hidden = false;
}
