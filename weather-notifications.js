self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(
    clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
      const page=windows.find(w=>w.url.startsWith(self.registration.scope));
      return page?page.focus():clients.openWindow(self.registration.scope);
    })
  );
});
