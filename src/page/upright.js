/* 2.11: portrait only. window.__SIDE pauses the game while the device is sideways; Android in full screen also locks it upright */
(function(){var q=matchMedia("(orientation:landscape) and (pointer:coarse)");var f=function(){window.__SIDE=q.matches};f();try{q.addEventListener("change",f)}catch(e){q.addListener(f)}
 document.addEventListener("fullscreenchange",function(){try{if(document.fullscreenElement&&screen.orientation&&screen.orientation.lock)screen.orientation.lock("portrait").catch(function(){})}catch(e){}})})();
