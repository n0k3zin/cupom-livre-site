(() => {
  const button = document.querySelector('#simulate');
  const scene = button.closest('.scene');
  button.hidden = false;
  button.onclick = () => {
    button.disabled = true;
    scene.classList.remove('replay');
    scene.querySelector('.profit').style.visibility = 'hidden';
    const show = (id, value) => { document.getElementById(id).textContent = value; };
    show('pix','− R$ 16,28');
    show('cut','− R$ 16,91');
    show('total','R$ 309,70');
    show('badge','Frete grátis');
    show('status','Exemplo com frete grátis. Buscando mais descontos…');
    button.textContent = 'Testando cupons…';
    setTimeout(() => {
      show('pix','− R$ 15,54');
      show('cut','− R$ 31,91');
      show('total','R$ 295,44');
      show('badge','Cupom ativo');
      show('status','Frete grátis e R$ 15,00 de desconto aplicados.');
      scene.querySelector('.profit').style.visibility = '';
      scene.classList.add('replay');
      button.textContent = 'Repetir demonstração';
      button.disabled = false;
    }, 1750);
  };
})();
