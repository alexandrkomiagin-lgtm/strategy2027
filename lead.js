// Заявка → оплата CloudPayments → Telegram-бот. Один файл на оба лендинга.
// Заявку принимает бот (он же пишет её в Google Таблицу). Если бот недоступен, заявка уходит в таблицу напрямую.
(function(){
  var API='https://bot-production-e0baa4fe.up.railway.app',SHEET='https://script.google.com/macros/s/AKfycbygZSJhhqDF1fWEisZyGPFcMhgHQu8iSNvkGVp2Xecicusv0Ql40SAWGBj7uzgO7DNGyw/exec';
  var forms=[].slice.call(document.querySelectorAll('form.lead')),q=new URLSearchParams(location.search);
  // Реферальная ссылка ?ref=код: помним, пока человек не оставит заявку
  var ref=q.get('ref')||'';try{if(/^[a-z0-9]{6}$/.test(ref))localStorage.setItem('ss_ref',ref);else ref=localStorage.getItem('ss_ref')||''}catch(e){}
  function clean(v){return String(v).trim().replace(/^[=+\-@\s]+/,'')}
  function done(form,title,text,btns){
    var d=form.nextElementSibling;form.style.display='none';d.hidden=false;
    d.querySelector('.ft').textContent=title;d.querySelector('.dt').textContent=text;
    var a=d.querySelector('.da');a.innerHTML='';
    (btns||[]).forEach(function(b){var e=document.createElement(b.href?'a':'button');e.className='btn btnf';e.textContent=b.text;if(b.href)e.href=b.href;else{e.type='button';e.onclick=b.go}a.appendChild(e)});
    d.focus({preventScroll:true});
  }
  function widget(){return new Promise(function(ok,no){if(window.cp)return ok();var s=document.createElement('script');s.src='https://widget.cloudpayments.ru/bundles/cloudpayments.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function paid(form,r){
    if(r.link){done(form,'Оплата прошла','Сейчас откроется Telegram-бот. В нём кнопка в закрытый канал стратсессии.',[{text:'Перейти в бот',href:r.link}]);setTimeout(function(){location.href=r.link},2500)}
    else done(form,'Оплата прошла','Место за тобой. Команда Александра напишет тебе и пришлёт доступ в закрытый канал.');
  }
  function pay(form,r,who){
    if(r.pay.url&&q.get('w')!=='1'){done(form,'Открываем страницу оплаты','Если она не открылась сама, нажми на кнопку.',[{text:'Перейти к оплате',href:r.pay.url}]);location.href=r.pay.url;return}
    var again=function(t){done(form,t,'Заявка сохранена, место закрепится после оплаты.',[{text:'Оплатить участие',go:function(){pay(form,r,who)}}])};
    again('Осталось оплатить участие');
    widget().then(function(){
      var p=r.pay,w=new cp.CloudPayments(),o={publicTerminalId:p.publicId,publicId:p.publicId,description:p.description,amount:p.amount,currency:p.currency,paymentSchema:'Single',externalId:p.invoiceId,invoiceId:p.invoiceId,accountId:p.invoiceId,skin:'modern',autoClose:3};
      if(who){o.receiptEmail=who.email;o.email=who.email;o.userInfo={accountId:p.invoiceId,email:who.email,phone:'+'+who.phone,firstName:who.name}}
      if(w.start){var fin=0,h=function(x){if(fin)return;if(x&&x.status==='success'){fin=1;fetch(API+'/status?id='+p.invoiceId).catch(function(){});paid(form,r)}else again('Оплата не завершена')};w.oncomplete=h;var pr=w.start(o);if(pr&&pr.then)pr.then(h,function(){again('Оплата не завершена')})}
      else w.pay('charge',o,{onSuccess:function(){paid(form,r)},onFail:function(){again('Оплата не завершена')}});
    }).catch(function(){again('Окно оплаты не открылось')});
  }
  forms.forEach(function(form){
    var el=form.elements,msg=form.querySelector('.msg'),btn=form.querySelector('[type=submit]'),txt=btn.innerHTML;
    form.addEventListener('input',function(e){e.target.classList.remove('bad');msg.textContent=''});
    form.addEventListener('submit',function(e){
      e.preventDefault();msg.textContent='';
      var ph=el.phone.value.replace(/\D/g,''),bad=[];
      if(ph.length===10)ph='7'+ph;if(ph.length===11&&ph[0]==='8')ph='7'+ph.slice(1);
      if(clean(el.name.value).length<2)bad.push([el.name,'Напиши имя.']);
      if(ph.length<11||ph.length>15)bad.push([el.phone,'Проверь телефон: нужен номер целиком, с кодом страны.']);
      if(!/^\S+@\S+\.\S{2,}$/.test(el.email.value.trim()))bad.push([el.email,'Проверь почту.']);
      if(!el.offer.checked)bad.push([el.offer,'Отметь согласие с офертой.']);
      if(!el.pd.checked)bad.push([el.pd,'Отметь согласие на обработку персональных данных.']);
      if(bad.length){bad.forEach(function(b){b[0].classList.add('bad')});msg.textContent=bad[0][1];bad[0][0].focus();return}
      var who={name:clean(el.name.value),phone:ph,email:clean(el.email.value)},site=location.origin+location.pathname;
      btn.disabled=true;btn.textContent='Отправляем…';
      fetch(API+'/lead',{method:'POST',body:JSON.stringify({name:who.name,phone:'+'+who.phone,email:who.email,offer:true,pd:true,news:el.news.checked,site:site,probe:q.get('probe')==='1',ref:ref})})
      .then(function(r){if(!r.ok)throw 0;return r.json()})
      .catch(function(){return fetch(SHEET,{method:'POST',body:JSON.stringify({name:who.name,phone:who.phone,email:who.email,offerAgreement:true,personalDataAgreement:true,mailingAgreement:el.news.checked,mediaAgreement:false,source:'Стратсессия 8-10 января | '+site})}).then(function(r){if(!r.ok)throw 0;return {}})})
      .then(function(r){
        if(r.pay)return pay(form,r,who);
        done(form,'Ты в списке',r.link?'Заявку получили. Оплату и доступ в закрытый канал пришлём в Telegram-бот, перейди в него сейчас.':'Заявку получили. Команда Александра напишет тебе и пришлёт оплату и доступ в закрытый канал.',r.link?[{text:'Перейти в бот',href:r.link}]:[]);
      })
      .catch(function(){btn.disabled=false;btn.innerHTML=txt;msg.textContent='Заявка не отправилась. Попробуй ещё раз или напиши на info@aleksandrkomyagin.ru.'});
    });
  });
  // Возврат со страницы оплаты и ссылка из бота: ?pay=<номер заявки>, ok=1 после успешной оплаты
  var id=q.get('pay');
  if(id&&forms.length){
    var f=forms[forms.length-1],n=0,ok=q.get('ok');
    var show=function(){f.parentNode.scrollIntoView({block:'center'})};
    done(f,ok==='1'?'Проверяем оплату':'Осталось оплатить участие',ok==='1'?'Это займёт несколько секунд.':'Загружаем твою заявку.');show();addEventListener('load',show);
    var ask=function(){fetch(API+'/status?id='+encodeURIComponent(id)).then(function(r){return r.json()}).then(function(r){
      if(!r.ok){f.style.display='';f.nextElementSibling.hidden=true;return}
      if(r.paid)return paid(f,r);
      if(ok==='1'&&n++<8)return setTimeout(ask,2500);
      if(ok==='1')return done(f,'Оплата обрабатывается','Банк ещё подтверждает платёж. Перейди в бот, он напишет, как только оплата придёт.',r.link?[{text:'Перейти в бот',href:r.link}]:[]);
      done(f,ok==='0'?'Оплата не прошла':'Осталось оплатить участие','Заявка сохранена, место закрепится после оплаты.',r.pay?[{text:'Перейти к оплате',go:function(){pay(f,r)}}]:[]);
    }).catch(function(){if(n++<8)setTimeout(ask,2500)})};ask();
  }
})();
