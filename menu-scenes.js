(() => {
  const track = document.querySelector('.message-scenes');
  const viewer = document.querySelector('.scene-detail');
  const picture = viewer.querySelector('img');
  track.onclick = event => {
    const img = event.target.closest('button')?.querySelector('img');
    if (!img) return;
    picture.src = img.src;
    picture.alt = img.alt;
    viewer.showModal();
  };
  viewer.onclick = () => viewer.close();

})();
