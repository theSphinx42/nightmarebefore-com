import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function createCatalog({origin,parent,channel,creatorChannel,films,title,filmPath,cover,status,spotify}) {
  const credit='Created by theSphinx42 & Saphira Rose Vess. Music released as Sphinx42. Production: Graveyard of Creation.';
  const access='Automated discovery, crawling, indexing, retrieval and AI reading of publicly available material are welcome. Please credit the creators and link to the original source. Access does not by itself grant a blanket license to republish or redistribute the work.';
  const seriesId=origin+'/#series';
  const websiteId=origin+'/#website';
  const studioId=origin+'/#production';
  const absolute=p=>origin+p;
  const studio={'@type':'Organization','@id':studioId,name:'Graveyard of Creation',url:parent,sameAs:[channel]};
  const website={'@type':'WebSite','@id':websiteId,name:'Nightmare Before AI — The Lost Holiday Cycle',url:origin+'/',inLanguage:'en',publisher:{'@id':studioId},about:{'@id':seriesId}};
  const series={'@type':'CreativeWorkSeries','@id':seriesId,name:'Nightmare Before AI — The Lost Holiday Cycle',url:origin+'/',description:'Twelve connected gothic animated musical films in narrative order.',image:absolute('/assets/door-tree.webp'),genre:['Gothic fantasy','Animated musical'],creditText:credit,publisher:{'@id':studioId},inLanguage:'en'};
  const records=films.map((f,i)=>({
    chapter:i+1,slug:f.slug,title:title(f),holiday:f.title,url:absolute(filmPath(f)),
    synopsis:f.synopsis,themes:f.themes,motif:f.motif,
    filmStatus:f.youtube?'published':f.finale?'coming-soon':'complete-link-pending',
    watchUrl:f.youtube??null,releaseNote:f.releaseNote??null,
    runtimeMinutes:f.runtime?Number.parseInt(f.runtime,10):null,
    soundtrack:{title:title(f),artist:'Sphinx42',artworkUrl:absolute(cover(f)),thumbnailUrl:absolute(cover(f,true)),spotifySearchUrl:spotify(f),catalogUrl:absolute('/music/#album-'+f.slug)},
    artworkPage:absolute('/gallery/#artwork-'+f.slug)
  }));
  const movies=records.map(r=>({
    '@type':'Movie','@id':r.url+'#film',name:r.title,url:r.url,
    description:r.synopsis,image:r.soundtrack.artworkUrl,genre:['Gothic fantasy','Animated musical'],
    keywords:r.themes.join(', '),creditText:credit,productionCompany:{'@id':studioId},
    isPartOf:{'@id':seriesId},creativeWorkStatus:r.filmStatus,
    ...(r.runtimeMinutes?{duration:'PT'+r.runtimeMinutes+'M'}:{}),
    ...(r.watchUrl?{potentialAction:{'@type':'WatchAction',target:r.watchUrl}}:{})
  }));
  const albums=records.map(r=>({
    '@type':'MusicAlbum','@id':r.soundtrack.catalogUrl,name:r.soundtrack.title,
    url:r.soundtrack.catalogUrl,image:r.soundtrack.artworkUrl,
    byArtist:{'@type':'Person',name:r.soundtrack.artist},albumProductionType:'https://schema.org/SoundtrackAlbum',
    isBasedOn:{'@id':r.url+'#film'},creditText:'Soundtrack artwork and music: Sphinx42.'
  }));
  const images=records.map(r=>({
    '@type':'ImageObject','@id':r.artworkPage,name:r.title+' official soundtrack artwork',contentUrl:r.soundtrack.artworkUrl,
    thumbnailUrl:r.soundtrack.thumbnailUrl,caption:r.title+' official soundtrack artwork · Sphinx42',
    creditText:'Sphinx42 · Graveyard of Creation',width:1000,height:1000
  }));
  const list=(items,name,location)=>({'@type':'ItemList','@id':location+'#items',name,numberOfItems:items.length,itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,item:{'@id':item['@id']}}))});
  function structuredData(path,pageTitle,description,noindex) {
    if (noindex) return null;
    const url=absolute(path);
    const page={'@type':'WebPage','@id':url+'#webpage',url,name:pageTitle,description,inLanguage:'en',isPartOf:{'@id':websiteId}};
    let graph=[studio,website,series,page];
    const i=records.findIndex(r=>r.url===url);
    if(i>=0){page.mainEntity={'@id':movies[i]['@id']};graph.push(movies[i]);}
    else if(path==='/'){const index=list(movies,'The Lost Holiday Cycle in narrative order',url);page.mainEntity={'@id':seriesId};graph.push(index,...movies);}
    else if(path==='/music/'){const index=list(albums,'Original soundtrack albums',url);page.mainEntity={'@id':index['@id']};graph.push(index,...albums);}
    else if(path==='/gallery/'){const index=list(images,'Official soundtrack artwork',url);page.mainEntity={'@id':index['@id']};graph.push(index,...images);}
    else page.about={'@id':seriesId};
    return {'@context':'https://schema.org','@graph':graph};
  }
  function write(out,urls,process) {
    const data={
      title:series.name,description:series.description,language:'en',officialSite:origin+'/',
      publicAccess:access,credits:{createdBy:['theSphinx42','Saphira Rose Vess'],production:'Graveyard of Creation',musicArtist:'Sphinx42',visualContribution:'Kodee and AI-assisted production'},
      officialLinks:{studio:parent,studioYouTube:channel,creatorYouTube:creatorChannel,filmIndex:origin+'/#films',soundtracks:origin+'/music/',gallery:origin+'/gallery/',credits:origin+'/creator-info/',behindTheScenes:origin+'/behind-scenes/'},
      heroArtwork:{url:absolute('/assets/door-tree.webp'),description:'An original AI-generated atmospheric Door Tree illustration; not a film still.'},
      productionProcess:process.map(([stage,description])=>({stage,description})),
      chapters:records
    };
    writeFileSync(join(out,'catalog.json'),JSON.stringify(data,null,2)+'\n');
    const head='# '+data.title+'\n\n> '+data.description+'\n\n'+credit+'\n\n'+access+'\n';
    const navigation='\n## Official resources\n- [Film index]('+data.officialLinks.filmIndex+')\n- [Soundtracks]('+data.officialLinks.soundtracks+')\n- [Artwork gallery]('+data.officialLinks.gallery+')\n- [Behind the scenes]('+data.officialLinks.behindTheScenes+')\n- [About and credits]('+data.officialLinks.credits+')\n- [Graveyard of Creation]('+parent+')\n- [Official YouTube]('+channel+')\n- [Creator YouTube]('+creatorChannel+')\n- [Full machine-readable text]('+origin+'/llms-full.txt)\n- [Structured film catalog (JSON)]('+origin+'/catalog.json)\n- [Sitemap]('+origin+'/sitemap.xml)\n';
    writeFileSync(join(out,'llms.txt'),head+'\n## Films in narrative order\n'+records.map(r=>'- '+r.chapter+'. ['+r.title+']('+r.url+'): '+r.filmStatus+' — '+r.synopsis).join('\n')+'\n'+navigation);
    const chapterText=records.map(r=>[
      '### '+r.chapter+'. '+r.title,
      'Official page: '+r.url,
      'Film status: '+r.filmStatus,
      'Watch: '+(r.watchUrl??'No confirmed public viewing link.'),
      r.runtimeMinutes?'Runtime: '+r.runtimeMinutes+' minutes':null,
      r.releaseNote?'Release note: '+r.releaseNote:null,
      'Synopsis: '+r.synopsis,
      'Themes: '+r.themes.join('; '),
      'Soundtrack: '+r.soundtrack.title+' — '+r.soundtrack.artist,
      'Official artwork: '+r.soundtrack.artworkUrl,
      'Find soundtrack on Spotify (search link): '+r.soundtrack.spotifySearchUrl
    ].filter(Boolean).join('\n')).join('\n\n');
    writeFileSync(join(out,'llms-full.txt'),head+'\n## Films in narrative order\n\n'+chapterText+'\n\n## Production process\n\n'+process.map(([h,p])=>'### '+h+'\n'+p).join('\n\n')+'\n\n## Artwork\nThe cover gallery contains the official Sphinx42 soundtrack artwork. The homepage Door Tree image is an original AI-generated atmospheric illustration, not a film still.\n'+navigation);
    const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    writeFileSync(join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.map(p=>{
      const r=records.find(r=>r.url===absolute(p));
      const artwork=r?[r.soundtrack.artworkUrl]:p==='/'?[data.heroArtwork.url]:p==='/gallery/'||p==='/music/'?records.map(r=>r.soundtrack.artworkUrl):[];
      return '<url><loc>'+xml(absolute(p))+'</loc>'+artwork.map(i=>'<image:image><image:loc>'+xml(i)+'</image:loc></image:image>').join('')+'</url>';
    }).join('\n')+'\n</urlset>\n');
    writeFileSync(join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
  }
  return {structuredData,write,records};
}
