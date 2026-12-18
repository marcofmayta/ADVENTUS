(function(A){
 'use strict';
 const pad=n=>String(n).padStart(2,'0');
 function parse(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3],dt=new Date(Date.UTC(y,mo-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?{y,m:mo,d}:null;}
 function iso(dt){return dt.getUTCFullYear()+'-'+pad(dt.getUTCMonth()+1)+'-'+pad(dt.getUTCDate());}
 function addDays(value,n){const c=parse(value);if(!c)throw new RangeError('Fecha civil inválida');return iso(new Date(Date.UTC(c.y,c.m-1,c.d+n)));}
 function firstSunday(y){if(!Number.isInteger(y)||y<1583||y>9998)throw new RangeError('Año fuera de rango');const date=new Date(Date.UTC(y,10,27));date.setUTCDate(27+(7-date.getUTCDay())%7);return iso(date);}
 function cycle(liturgicalYear){return ['C','A','B'][((liturgicalYear%3)+3)%3];}
 function sundays(y){const first=firstSunday(y);return [0,7,14,21].map(n=>addDays(first,n));}
 function duration(y){const c=parse(firstSunday(y));return Math.round((Date.UTC(y,11,25)-Date.UTC(c.y,c.m-1,c.d))/86400000);}
 function antiphon(value){const c=parse(value);return c&&c.m===12&&c.d>=17&&c.d<=23?c.d:null;}
 function week(value){const c=parse(value);if(!c)return null;const first=firstSunday(c.y);if(value<first||value>=c.y+'-12-25')return 0;return sundays(c.y).filter(s=>s<=value).length;}
 function state(value){const c=parse(value);if(!c)return {kind:'invalid',week:0};const first=firstSunday(c.y);if(value<first)return {kind:'before',week:0,start:first,year:c.y,cycle:cycle(c.y+1)};if(value>=c.y+'-12-25')return {kind:'christmas',week:0,year:c.y,next:firstSunday(c.y+1)};return {kind:'advent',week:week(value),stage:value>=c.y+'-12-17'?2:1,year:c.y,cycle:cycle(c.y+1)};}
 function civil(now,zone){if(!(now instanceof Date)||Number.isNaN(now.getTime()))return null;if(zone==='local')return now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now),get=t=>p.find(x=>x.type===t).value;return get('year')+'-'+get('month')+'-'+get('day');}catch(e){return null;}}
 function midnight(y,zone){if(zone==='local')return new Date(y,11,25).getTime();const wall=Date.UTC(y,11,25);let candidate=wall;for(let i=0;i<4;i++){const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(candidate)),get=t=>+p.find(x=>x.type===t).value;const represented=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));candidate+=wall-represented;}return candidate;}
 function countdown(now,zone){const c=parse(civil(now,zone)||'');if(!c)return null;let year=c.y;if(c.m===12&&c.d>=25)year++;const total=Math.max(0,Math.floor((midnight(year,zone)-now.getTime())/1000));return {year,days:Math.floor(total/86400),hours:Math.floor(total/3600)%24,minutes:Math.floor(total/60)%60,seconds:total%60};}
 A.calendar={parse,addDays,firstSunday,sundays,cycle,duration,antiphon,week,state,civil,midnight,countdown};
})(window.Adventus=window.Adventus||{});
