const {chromium}=require('playwright');
// each layer: a white shape on black; relief.py inflates it and stacks it
const curl=(x,y,r,f=1)=>{let d='';for(let i=0;i<=44;i++){const a=i/44*Math.PI*3.7,q=r*(1-i/50);d+=(i?'L':'M')+(x+f*Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${r*.34}" stroke-linecap="round"/>`};
const beard='M448 505 C462 560 505 590 560 598 C610 604 650 612 690 640 C716 668 722 720 716 790 C712 846 704 884 694 915 C640 930 560 930 505 915 C470 850 452 760 440 660 C434 600 436 540 448 505Z';
let curls='';const rows=[[612,470,560],[650,470,690],[690,462,705],[730,464,710],[770,470,708],[810,480,706],[850,490,702],[889,503,696]];
rows.forEach(([y,a,b],r)=>{const n=Math.round((b-a)/39);for(let i=0;i<=n;i++)curls+=curl(a+(b-a)*i/n,y,17.5,r%2?1:-1)});
let bun='';[[462,322],[500,306],[538,300],[576,302],[612,310]].forEach(([y,x],r)=>{for(let i=0;i<3;i++)bun+=curl(x+18+i*37,y,17,r%2?1:-1)});
const L={
 robe:'<path d="M330 640 C250 690 170 760 120 1000 L860 1000 C850 940 800 880 720 850 L440 700Z"/>',
 folds:[0,1,2,3,4,5].map(i=>`<path d="M${330-i*30} ${700+i*32} C${400-i*20} ${800+i*28} ${520-i*10} ${900+i*22} ${700-i*16} ${960+i*24}" fill="none" stroke="#fff" stroke-width="11"/>`).join(''),
 bun:'<path d="M318 420 C278 470 274 560 300 640 C330 672 400 670 440 650 L450 430Z"/>', buncurls:bun,
 neck:'<path d="M400 520 L470 520 L520 800 L380 790 C360 700 380 600 400 520Z"/>',
 face:'<path d="M420 370 L668 372 C676 398 674 420 668 440 C664 454 668 462 676 478 C692 512 716 542 734 566 C742 580 732 592 712 594 C700 595 698 600 702 612 C708 622 706 630 696 634 C704 640 706 650 698 660 L560 690 L440 640 C420 560 412 460 420 370Z"/>',
 cheek:'<ellipse cx="598" cy="548" rx="66" ry="52"/>',
 brow:'<path d="M546 452 C576 424 630 420 674 436 L676 452 C634 440 586 446 552 466Z"/>',
 eyelid:'<path d="M562 494 C584 464 632 462 664 488 C634 516 590 518 562 494Z"/>',
 eyeball:'<path d="M576 493 C594 474 628 473 652 489 C628 508 596 509 576 493Z"/>', pupil:'<circle cx="622" cy="490" r="12"/>',
 nostril:'<path d="M682 566 C692 552 712 560 714 578 C708 590 688 590 682 566Z"/>',
 lips:'<path d="M650 622 C672 606 694 606 704 614 C708 624 700 630 688 631 C700 634 706 646 698 656 C680 662 662 652 650 622Z"/>',
 ear:'<path d="M452 468 C452 432 496 424 508 458 C516 490 496 510 490 540 C484 562 458 558 456 532Z"/>', earin:'<path d="M468 474 C470 452 492 452 494 472 C496 494 478 504 474 530" fill="none" stroke="#fff" stroke-width="9"/>',
 beard:`<path d="${beard}"/>`, curls,
 stache:'<path d="M566 640 C590 606 640 596 694 602 C700 610 690 616 672 618 C640 628 610 650 582 664 C566 664 560 654 566 640Z"/>',
 dome:'<path d="M326 330 C318 190 400 110 505 110 C612 112 688 190 676 330Z"/>',
 brim:'<path d="M300 300 C290 300 284 312 286 330 C290 372 300 392 318 396 L684 392 C704 388 712 368 712 340 C712 312 704 300 692 298Z"/>',
 necklace:[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${352+i*13}" cy="${690+i*26}" r="15"/>`).join('')
};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2000,height:2000}});await p.goto('file://'+__dirname+'/masks.html');for(const k in L){await p.evaluate(h=>{document.getElementById('s').innerHTML=h},L[k]);await p.screenshot({path:__dirname+'/m_'+k+'.png'})}await b.close()})();
