function openLinkedSection() {
  let fragment
  try{fragment=decodeURIComponent(location.hash.slice(1))}catch{return}
  const item=document.getElementById(fragment)
  if(item?.matches('.profile details'))item.open=true
}
window.addEventListener('hashchange',openLinkedSection)
openLinkedSection()
