import { Component } from "vue";
import Base from "./Base.vue";
import cards from "./cards.vue";
import List from "./List.vue";
import WebTV from "./WebTV.vue";
import Carrousel from "./Carrousel.vue";
import Gallery from "./Gallery.vue";
import Quote from "./Quote.vue";
import Video from "./Video.vue";
import Hero from "./Hero.vue";
import CardGrid from "./CardGrid.vue";
import Filters from "./Filters.vue";
import Blog from "./Blog.vue";
import BlogPost from "./BlogPost.vue";
import Wiki from "./Wiki.vue";
import WikiPost from "./WikiPost.vue";
import ImpactCards from "./ImpactCards.vue";
import VerticalTabs from "./VerticalTabs.vue";
import TournamentTimeline from "./TournamentTimeline.vue";
import ResearchArticle from "./ResearchArticle.vue";


export { Base };
export default {
    Base,
    cards,
    List,
    WebTV,
    Carrousel,
    Gallery,
    Quote,
    Video,
    Hero,
    CardGrid,
    Filters,
    Blog,
    BlogPost,
    Wiki,
    WikiPost,
    ImpactCards,
    VerticalTabs,
    TournamentTimeline,
    ResearchArticle,
    
} as Record<string, Component>
