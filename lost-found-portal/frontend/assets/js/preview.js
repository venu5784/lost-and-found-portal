document.addEventListener('DOMContentLoaded', () => {
  const previewInput = document.querySelector('[data-preview-image]');
  const previewImage = document.getElementById('image-preview');

  if (!previewInput || !previewImage) return;

  previewInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      previewImage.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
});
