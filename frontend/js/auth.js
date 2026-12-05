document.addEventListener("DOMContentLoaded",()=>{
 const login=document.querySelector("#loginForm"),register=document.querySelector("#registerForm");
 async function submit(form,url){
  const data=Object.fromEntries(new FormData(form).entries());
  const msg=form.querySelector(".form-message");msg.textContent="Please wait...";
  try{await api(url,{method:"POST",body:JSON.stringify(data)});location.href="index.html"}
  catch(e){msg.textContent=e.message}
 }
 login?.addEventListener("submit",e=>{e.preventDefault();submit(login,"/api/auth/login")});
 register?.addEventListener("submit",e=>{e.preventDefault();submit(register,"/api/auth/register")});
});
