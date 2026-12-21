// The English course: what the lesson trail teaches, section by section.
//
// A section is a big step of the course with its level (A1 is the very
// beginning, B2 is upper-intermediate). A section has units, and a unit has
// lessons. Each lesson can have three kinds of exercise:
//   words   pick the translation of a word (from 4 words of the same lesson)
//   gaps    complete a sentence: "She ___ a teacher." → am / is / are
//   builds  build a sentence: the Portuguese is shown, you tap the English
//           words in the right order (some extra words are there to trick you)
// A lesson asks its words first, then its gaps, then its builds: first you
// learn the words, then you use them.
//
// Only data here. The rules are in lessons.ts.
// Lesson ids are saved with the stars, so never change an id.

import type { Section } from "./lessons";
import type { Term } from "./map";

const w = (en: string, pt: string): Term => ({ en, pt });
// A sentence with a gap ("___"), its translation, the right word and the wrong ones.
const gap = (en: string, pt: string, answer: string, wrong: string[]) => ({ en, pt, answer, wrong });
// A sentence to build, its translation, and extra words that do not belong in it.
const build = (en: string, pt: string, extra: string[] = []) => ({ en, pt, extra });
// A sentence with other right orders of the same words ("Turn the light off.").
const either = (en: string, also: string, pt: string, extra: string[] = []) => ({ en, pt, extra, also: [also] });

export const SECTIONS: readonly Section[] = [
  {
    name: { en: "Section 1: First steps", pt: "Seção 1: Primeiros passos" },
    level: "A1",
    units: [
      {
        name: { en: "Unit 1: Hello!", pt: "Unidade 1: Olá!" },
        lessons: [
          {
            id: "greetings",
            name: { en: "Greetings", pt: "Cumprimentos" },
            words: [
              w("hello", "olá"),
              w("goodbye", "tchau"),
              w("good morning", "bom dia"),
              w("thank you", "obrigado"),
              w("please", "por favor"),
              w("yes", "sim"),
              w("no", "não"),
            ],
          },
          {
            id: "polite",
            name: { en: "Polite words", pt: "Palavras educadas" },
            words: [
              w("sorry", "desculpe"),
              w("excuse me", "com licença"),
              w("you're welcome", "de nada"),
              w("good afternoon", "boa tarde"),
              w("good night", "boa noite"),
              w("of course", "claro"),
            ],
            builds: [
              build("Thank you very much.", "Muito obrigado.", ["please"]),
              build("Excuse me, please.", "Com licença, por favor.", ["sorry"]),
            ],
          },
          {
            id: "phrases",
            name: { en: "Phrases", pt: "Frases" },
            words: [
              w("How are you?", "Como você está?"),
              w("I'm fine", "Estou bem"),
              w("What's your name?", "Qual é o seu nome?"),
              w("My name is…", "Meu nome é…"),
              w("Nice to meet you", "Prazer em conhecer você"),
              w("See you later", "Até mais"),
            ],
          },
          {
            id: "cafe",
            name: { en: "At the café", pt: "No café" },
            words: [w("tea", "chá"), w("juice", "suco"), w("cake", "bolo"), w("sugar", "açúcar"), w("cup", "xícara"), w("café", "cafeteria")],
            gaps: [
              gap("A coffee, ___.", "Um café, por favor.", "please", ["sorry", "hello"]),
              gap("A cup ___ tea, please.", "Uma xícara de chá, por favor.", "of", ["and", "or"]),
            ],
            builds: [
              build("A coffee, please.", "Um café, por favor.", ["tea"]),
              build("A tea and a cake, please.", "Um chá e um bolo, por favor.", ["or"]),
              build("Thank you, goodbye.", "Obrigado, tchau.", ["hello"]),
            ],
          },
          {
            id: "and_or",
            name: { en: "And, or", pt: "E, ou" },
            words: [w("and", "e"), w("or", "ou"), w("milk", "leite"), w("water", "água"), w("bread", "pão")],
            gaps: [
              gap("Coffee ___ tea?", "Café ou chá?", "or", ["and"]),
              gap("Bread ___ milk, please.", "Pão e leite, por favor.", "and", ["or"]),
              gap("Juice ___ water?", "Suco ou água?", "or", ["and"]),
              gap("Cake ___ coffee, please.", "Bolo e café, por favor.", "and", ["or"]),
            ],
            builds: [
              build("Tea or juice?", "Chá ou suco?", ["and"]),
              build("Water and bread, please.", "Água e pão, por favor.", ["or"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 2: About me", pt: "Unidade 2: Sobre mim" },
        lessons: [
          {
            id: "people",
            name: { en: "People", pt: "Pessoas" },
            words: [w("I", "eu"), w("you", "você"), w("friend", "amigo"), w("teacher", "professor"), w("student", "aluno"), w("name", "nome")],
          },
          {
            id: "numbers",
            name: { en: "Numbers", pt: "Números" },
            words: [
              w("one", "um"),
              w("two", "dois"),
              w("three", "três"),
              w("four", "quatro"),
              w("five", "cinco"),
              w("six", "seis"),
              w("seven", "sete"),
              w("eight", "oito"),
              w("nine", "nove"),
              w("ten", "dez"),
            ],
          },
          {
            id: "i_am",
            name: { en: "I am", pt: "Eu sou, eu estou" },
            gaps: [
              gap("I ___ a student.", "Eu sou aluno.", "am", ["is", "are"]),
              gap("I ___ from Brazil.", "Eu sou do Brasil.", "am", ["is", "are"]),
              gap("I am ___ teacher.", "Eu sou professor.", "a", ["an", "I"]),
              gap("___ am fine, thank you.", "Eu estou bem, obrigado.", "I", ["You", "My"]),
            ],
            builds: [
              build("I am a teacher.", "Eu sou professor.", ["is"]),
              build("I am from Brazil.", "Eu sou do Brasil.", ["you"]),
              build("I am fine.", "Eu estou bem.", ["are"]),
            ],
          },
          {
            id: "articles",
            name: { en: "A, an, the", pt: "Um, uma, o, a" },
            words: [w("apple", "maçã"), w("egg", "ovo"), w("dog", "cachorro"), w("house", "casa"), w("sun", "sol")],
            gaps: [
              gap("I have ___ apple.", "Eu tenho uma maçã.", "an", ["a"]),
              gap("I have ___ dog.", "Eu tenho um cachorro.", "a", ["an"]),
              gap("It is ___ egg.", "É um ovo.", "an", ["a"]),
              gap("___ sun is hot.", "O sol está quente.", "The", ["A", "An"]),
              gap("It is ___ house.", "É uma casa.", "a", ["an"]),
            ],
            builds: [build("The dog is here.", "O cachorro está aqui.", ["a"])],
          },
          {
            id: "meet_you",
            name: { en: "Nice to meet you", pt: "Prazer em conhecer você" },
            words: [w("from", "de"), w("old", "velho"), w("years", "anos"), w("here", "aqui")],
            builds: [
              build("My name is Ana.", "Meu nome é Ana.", ["I"]),
              build("Nice to meet you.", "Prazer em conhecer você.", ["me"]),
              build("I am twenty years old.", "Eu tenho vinte anos.", ["have"]),
              build("I am from Brazil.", "Eu sou do Brasil.", ["the"]),
              build("What is your name?", "Qual é o seu nome?", ["my"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 3: Where is it?", pt: "Unidade 3: Onde fica?" },
        lessons: [
          {
            id: "classroom",
            name: { en: "The classroom", pt: "A sala de aula" },
            words: [w("book", "livro"), w("pen", "caneta"), w("chair", "cadeira"), w("desk", "carteira"), w("door", "porta"), w("window", "janela")],
          },
          {
            // The rooms of Ternissa University, with the same names as their signs.
            id: "university",
            name: { en: "At the university", pt: "Na universidade" },
            words: [
              w("library", "biblioteca"),
              w("cafeteria", "refeitório"),
              w("garden", "jardim"),
              w("dormitory", "dormitório"),
              w("classroom", "sala de aula"),
              w("entrance hall", "hall de entrada"),
            ],
          },
          {
            id: "travel",
            name: { en: "Travel", pt: "Viagem" },
            words: [
              w("airport", "aeroporto"),
              w("train", "trem"),
              w("bus", "ônibus"),
              w("ticket", "passagem"),
              w("station", "estação"),
              w("street", "rua"),
              w("map", "mapa"),
            ],
          },
          {
            id: "where_is",
            name: { en: "Where is…?", pt: "Onde fica…?" },
            words: [w("where", "onde"), w("bank", "banco"), w("hotel", "hotel"), w("near", "perto"), w("bathroom", "banheiro")],
            gaps: [
              gap("___ is the bank?", "Onde fica o banco?", "Where", ["What", "Who"]),
              gap("Where ___ the hotel?", "Onde fica o hotel?", "is", ["am", "are"]),
              gap("The station is ___ here.", "A estação fica perto daqui.", "near", ["where", "please"]),
            ],
            builds: [
              build("Where is the bathroom?", "Onde fica o banheiro?", ["are"]),
              build("The bank is near the hotel.", "O banco fica perto do hotel.", ["where"]),
              build("Excuse me, where is the station?", "Com licença, onde fica a estação?", ["sorry"]),
            ],
          },
          {
            id: "plurals",
            name: { en: "One, two, many", pt: "Um, dois, muitos" },
            gaps: [
              gap("two ___", "dois livros", "books", ["book"]),
              gap("three ___", "três ônibus", "buses", ["bus", "buss"]),
              gap("one ___", "uma maçã", "apple", ["apples"]),
              gap("four ___", "quatro caixas", "boxes", ["box", "boxs"]),
              gap("five ___", "cinco passagens", "tickets", ["ticket"]),
            ],
            builds: [
              build("I have two tickets.", "Eu tenho duas passagens.", ["ticket"]),
              build("The buses are here.", "Os ônibus estão aqui.", ["bus"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 4: At the restaurant", pt: "Unidade 4: No restaurante" },
        lessons: [
          {
            id: "food",
            name: { en: "Food", pt: "Comida" },
            words: [
              w("bread", "pão"),
              w("rice", "arroz"),
              w("beans", "feijão"),
              w("apple", "maçã"),
              w("water", "água"),
              w("coffee", "café"),
              w("milk", "leite"),
            ],
          },
          {
            id: "restaurant",
            name: { en: "The restaurant", pt: "O restaurante" },
            words: [
              w("menu", "cardápio"),
              w("waiter", "garçom"),
              w("table", "mesa"),
              w("bill", "conta"),
              w("fork", "garfo"),
              w("knife", "faca"),
              w("spoon", "colher"),
              w("plate", "prato"),
            ],
          },
          {
            id: "the_bill",
            name: { en: "Paying the bill", pt: "Pagando a conta" },
            words: [w("pay", "pagar"), w("card", "cartão"), w("cash", "dinheiro vivo"), w("How much?", "Quanto?")],
            gaps: [
              gap("The ___, please.", "A conta, por favor.", "bill", ["menu", "fork"]),
              gap("How ___ is it?", "Quanto custa?", "much", ["many", "where"]),
            ],
            builds: [
              build("The bill, please.", "A conta, por favor.", ["menu"]),
              build("How much is it?", "Quanto custa?", ["many"]),
              build("Here is the menu.", "Aqui está o cardápio.", ["bill"]),
            ],
          },
          {
            id: "adjectives",
            name: { en: "Big and small", pt: "Grande e pequeno" },
            words: [w("big", "grande"), w("small", "pequeno"), w("hot", "quente"), w("cold", "frio"), w("good", "bom"), w("new", "novo")],
            builds: [
              build("a red apple", "uma maçã vermelha"),
              build("a big table", "uma mesa grande"),
              build("a hot coffee", "um café quente"),
              build("The soup is cold.", "A sopa está fria."),
              build("It is a good menu.", "É um bom cardápio."),
            ],
          },
          {
            id: "my_your",
            name: { en: "My, your", pt: "Meu, seu" },
            words: [w("my", "meu"), w("your", "seu"), w("soup", "sopa"), w("seat", "lugar")],
            gaps: [
              gap("This is ___ book.", "Este é o meu livro.", "my", ["your", "I"]),
              gap("Is this ___ pen?", "Esta é a sua caneta?", "your", ["my", "you"]),
              gap("___ name is Leo.", "Meu nome é Leo.", "My", ["Your", "I"]),
              gap("What is ___ name?", "Qual é o seu nome?", "your", ["my", "you"]),
            ],
            builds: [
              build("My coffee is cold.", "Meu café está frio.", ["your"]),
              build("Your soup is here.", "Sua sopa está aqui.", ["my"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 5: Family and friends", pt: "Unidade 5: Família e amigos" },
        lessons: [
          {
            id: "family",
            name: { en: "Family", pt: "Família" },
            words: [
              w("mother", "mãe"),
              w("father", "pai"),
              w("sister", "irmã"),
              w("brother", "irmão"),
              w("baby", "bebê"),
              w("family", "família"),
            ],
          },
          {
            id: "animals",
            name: { en: "Animals", pt: "Animais" },
            words: [
              w("dog", "cachorro"),
              w("cat", "gato"),
              w("bird", "pássaro"),
              w("fish", "peixe"),
              w("horse", "cavalo"),
              w("cow", "vaca"),
            ],
          },
          {
            id: "he_she",
            name: { en: "He is, she is", pt: "Ele é, ela é" },
            words: [w("he", "ele"), w("she", "ela"), w("son", "filho"), w("daughter", "filha")],
            gaps: [
              gap("He ___ my brother.", "Ele é meu irmão.", "is", ["am", "are"]),
              gap("She ___ a doctor.", "Ela é médica.", "is", ["am", "are"]),
              gap("___ is my mother.", "Ela é minha mãe.", "She", ["He", "I"]),
              gap("___ is my father.", "Ele é meu pai.", "He", ["She", "I"]),
            ],
            builds: [
              build("She is my sister.", "Ela é minha irmã.", ["he"]),
              build("He is ten years old.", "Ele tem dez anos.", ["has"]),
            ],
          },
          {
            id: "have_has",
            name: { en: "I have, she has", pt: "Eu tenho, ela tem" },
            gaps: [
              gap("I ___ a sister.", "Eu tenho uma irmã.", "have", ["has"]),
              gap("She ___ a cat.", "Ela tem um gato.", "has", ["have"]),
              gap("He ___ two brothers.", "Ele tem dois irmãos.", "has", ["have"]),
              gap("You ___ a big family.", "Você tem uma família grande.", "have", ["has"]),
              gap("My mother ___ a dog.", "Minha mãe tem um cachorro.", "has", ["have"]),
            ],
            builds: [
              build("She has a dog.", "Ela tem um cachorro.", ["have"]),
              build("I have two sisters.", "Eu tenho duas irmãs.", ["has"]),
            ],
          },
          {
            id: "is_he",
            name: { en: "Is he…?", pt: "Ele é…?" },
            gaps: [
              gap("___ she your mother?", "Ela é sua mãe?", "Is", ["Am", "Are"]),
              gap("Yes, she ___.", "Sim, ela é.", "is", ["am", "has"]),
              gap("Is ___ your brother?", "Ele é seu irmão?", "he", ["she", "I"]),
              gap("No, he is ___.", "Não, ele não é.", "not", ["no", "yes"]),
            ],
            builds: [
              build("Is he your father?", "Ele é seu pai?", ["she"]),
              build("Is she a teacher?", "Ela é professora?", ["he"]),
              build("Yes, he is.", "Sim, ele é.", ["no"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 6: Jobs", pt: "Unidade 6: Profissões" },
        lessons: [
          {
            id: "jobs",
            name: { en: "Jobs", pt: "Profissões" },
            words: [
              w("doctor", "médico"),
              w("nurse", "enfermeiro"),
              w("cook", "cozinheiro"),
              w("driver", "motorista"),
              w("farmer", "fazendeiro"),
              w("engineer", "engenheiro"),
              w("lawyer", "advogado"),
            ],
          },
          {
            id: "you_are",
            name: { en: "You are", pt: "Você é" },
            gaps: [
              gap("You ___ a good teacher.", "Você é um bom professor.", "are", ["is", "am"]),
              gap("___ you a nurse?", "Você é enfermeiro?", "Are", ["Is", "Am"]),
              gap("You are ___ engineer.", "Você é engenheiro.", "an", ["a"]),
              gap("Yes, I ___.", "Sim, eu sou.", "am", ["are", "is"]),
            ],
            builds: [
              build("You are a doctor.", "Você é médico.", ["is"]),
              build("Are you a cook?", "Você é cozinheiro?", ["is"]),
              build("You are my friend.", "Você é meu amigo.", ["am"]),
            ],
          },
          {
            id: "at_work",
            name: { en: "At work", pt: "No trabalho" },
            words: [
              w("office", "escritório"),
              w("boss", "chefe"),
              w("meeting", "reunião"),
              w("computer", "computador"),
              w("job", "emprego"),
              w("hospital", "hospital"),
            ],
          },
          {
            id: "my_job",
            name: { en: "My job", pt: "Meu trabalho" },
            gaps: [
              gap("What is your ___?", "Qual é a sua profissão?", "job", ["boss", "work"]),
              gap("I am ___ nurse.", "Eu sou enfermeira.", "a", ["an", "the"]),
              gap("My boss is ___ the office.", "Meu chefe está no escritório.", "in", ["on", "at"]),
            ],
            builds: [
              build("What is your job?", "Qual é a sua profissão?", ["my"]),
              build("I am a driver.", "Eu sou motorista.", ["an"]),
              build("My boss is nice.", "Meu chefe é legal.", ["your"]),
              build("The meeting is in the office.", "A reunião é no escritório.", ["on"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 7: Clothes and colors", pt: "Unidade 7: Roupas e cores" },
        lessons: [
          {
            id: "colors",
            name: { en: "Colors", pt: "Cores" },
            words: [w("red", "vermelho"), w("blue", "azul"), w("green", "verde"), w("yellow", "amarelo"), w("black", "preto"), w("white", "branco")],
          },
          {
            id: "body",
            name: { en: "The body", pt: "O corpo" },
            words: [w("head", "cabeça"), w("hand", "mão"), w("eye", "olho"), w("mouth", "boca"), w("foot", "pé"), w("arm", "braço")],
          },
          {
            id: "clothes",
            name: { en: "Clothes", pt: "Roupas" },
            words: [w("shirt", "camisa"), w("pants", "calça"), w("shoes", "sapatos"), w("hat", "chapéu"), w("dress", "vestido"), w("jacket", "jaqueta")],
          },
          {
            id: "store",
            name: { en: "At the store", pt: "Na loja" },
            words: [w("store", "loja"), w("price", "preço"), w("size", "tamanho"), w("cheap", "barato"), w("expensive", "caro"), w("money", "dinheiro")],
            builds: [
              build("The blue shirt is cheap.", "A camisa azul é barata."),
              build("The black shoes are expensive.", "Os sapatos pretos são caros."),
              build("What size is it?", "Qual é o tamanho?", ["price"]),
            ],
          },
          {
            id: "i_like",
            name: { en: "I like, we want", pt: "Eu gosto, nós queremos" },
            words: [w("like", "gostar"), w("want", "querer"), w("need", "precisar"), w("we", "nós")],
            gaps: [
              gap("I ___ this shirt.", "Eu gosto desta camisa.", "like", ["likes"]),
              gap("We ___ blue shoes.", "Nós queremos sapatos azuis.", "want", ["wants"]),
              gap("You ___ a new jacket.", "Você precisa de uma jaqueta nova.", "need", ["needs"]),
            ],
            builds: [
              build("I like the red dress.", "Eu gosto do vestido vermelho.", ["likes"]),
              build("We want two hats.", "Nós queremos dois chapéus.", ["wants"]),
              build("You need new shoes.", "Você precisa de sapatos novos.", ["needs"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 8: My day", pt: "Unidade 8: Meu dia" },
        lessons: [
          {
            id: "days",
            name: { en: "Days of the week", pt: "Dias da semana" },
            words: [
              w("Monday", "segunda-feira"),
              w("Tuesday", "terça-feira"),
              w("Wednesday", "quarta-feira"),
              w("Thursday", "quinta-feira"),
              w("Friday", "sexta-feira"),
              w("Saturday", "sábado"),
              w("Sunday", "domingo"),
            ],
          },
          {
            id: "verbs",
            name: { en: "Verbs", pt: "Verbos" },
            words: [w("eat", "comer"), w("drink", "beber"), w("read", "ler"), w("write", "escrever"), w("sleep", "dormir"), w("walk", "andar")],
          },
          {
            id: "routine",
            name: { en: "My routine", pt: "Minha rotina" },
            words: [
              w("wake up", "acordar"),
              w("have breakfast", "tomar café da manhã"),
              w("take a shower", "tomar banho"),
              w("go to school", "ir para a escola"),
              w("go to bed", "ir para a cama"),
              w("work", "trabalhar"),
            ],
            builds: [
              build("I wake up at seven.", "Eu acordo às sete.", ["in"]),
              build("I go to bed at ten.", "Eu vou para a cama às dez.", ["the"]),
              build("We have breakfast at home.", "Nós tomamos café da manhã em casa.", ["has"]),
            ],
          },
          {
            id: "our",
            name: { en: "Our", pt: "Nosso" },
            words: [w("our", "nosso"), w("home", "casa"), w("kitchen", "cozinha"), w("class", "aula")],
            gaps: [
              gap("This is ___ house.", "Esta é a nossa casa.", "our", ["we", "us"]),
              gap("___ teacher is nice.", "Nossa professora é legal.", "Our", ["We", "Us"]),
              gap("We eat in ___ kitchen.", "Nós comemos na nossa cozinha.", "our", ["we", "us"]),
            ],
            builds: [
              build("Our class is on Monday.", "Nossa aula é na segunda-feira.", ["we"]),
              build("We read in our garden.", "Nós lemos no nosso jardim.", ["us"]),
            ],
          },
          {
            id: "do_you",
            name: { en: "Do you…?", pt: "Você…?" },
            gaps: [
              gap("___ you work on Monday?", "Você trabalha na segunda-feira?", "Do", ["Are", "Is"]),
              gap("Yes, I ___.", "Sim, eu trabalho.", "do", ["am", "is"]),
              gap("Do you ___ coffee?", "Você bebe café?", "drink", ["drinks", "eat"]),
            ],
            builds: [
              build("Do you drink coffee?", "Você bebe café?", ["are"]),
              build("Do you walk to school?", "Você anda até a escola?", ["is"]),
              build("Do you read books?", "Você lê livros?", ["are"]),
              build("Yes, I do.", "Sim, eu leio.", ["am"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 9: Free time", pt: "Unidade 9: Tempo livre" },
        lessons: [
          {
            id: "feelings",
            name: { en: "Feelings", pt: "Sentimentos" },
            words: [w("happy", "feliz"), w("sad", "triste"), w("tired", "cansado"), w("hungry", "com fome"), w("angry", "bravo"), w("sick", "doente")],
          },
          {
            id: "hobbies",
            name: { en: "Hobbies", pt: "Passatempos" },
            words: [
              w("music", "música"),
              w("soccer", "futebol"),
              w("movie", "filme"),
              w("game", "jogo"),
              w("dance", "dançar"),
              w("swim", "nadar"),
              w("draw", "desenhar"),
            ],
          },
          {
            id: "what_do",
            name: { en: "What do you…?", pt: "O que você…?" },
            words: [w("what", "o que"), w("when", "quando"), w("play", "jogar"), w("weekend", "fim de semana")],
            gaps: [
              gap("What ___ you do on Sunday?", "O que você faz no domingo?", "do", ["are", "is"]),
              gap("Where do you ___ soccer?", "Onde você joga futebol?", "play", ["plays", "swim"]),
              gap("___ do you swim?", "Quando você nada?", "When", ["Who", "Is"]),
            ],
            builds: [
              build("What do you like?", "Do que você gosta?", ["are"]),
              build("Where do you swim?", "Onde você nada?", ["is"]),
              build("What do you do on the weekend?", "O que você faz no fim de semana?", ["are"]),
            ],
          },
          {
            id: "not_be",
            name: { en: "I am not", pt: "Eu não sou, eu não estou" },
            gaps: [
              gap("I am ___ tired.", "Eu não estou cansado.", "not", ["no"]),
              gap("She ___ not here.", "Ela não está aqui.", "is", ["are", "am"]),
              gap("We ___ not at home.", "Nós não estamos em casa.", "are", ["is", "am"]),
              gap("He is ___ my friend.", "Ele não é meu amigo.", "not", ["no"]),
            ],
            builds: [
              build("I am not hungry.", "Eu não estou com fome.", ["no"]),
              build("He is not sad.", "Ele não está triste.", ["no"]),
              build("The movie is not good.", "O filme não é bom.", ["no"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 2: Out and about", pt: "Seção 2: Por aí" },
    level: "A2",
    units: [
      {
        name: { en: "Unit 10: Studies and places", pt: "Unidade 10: Estudos e lugares" },
        lessons: [
          {
            id: "school",
            name: { en: "At school", pt: "Na escola" },
            words: [
              w("homework", "lição de casa"),
              w("exam", "prova"),
              w("notebook", "caderno"),
              w("subject", "matéria"),
              w("grade", "nota"),
              w("break", "intervalo"),
              w("math", "matemática"),
            ],
          },
          {
            id: "they",
            name: { en: "They", pt: "Eles, elas" },
            words: [w("they", "eles"), w("classmate", "colega de classe"), w("today", "hoje"), w("tomorrow", "amanhã")],
            gaps: [
              gap("They ___ students.", "Eles são alunos.", "are", ["is", "am"]),
              gap("They ___ in the library.", "Elas estão na biblioteca.", "are", ["is", "am"]),
              gap("___ have a big school.", "Eles têm uma escola grande.", "They", ["He", "She"]),
            ],
            builds: [
              build("They are in the classroom.", "Eles estão na sala de aula.", ["is"]),
              build("They have an exam today.", "Eles têm uma prova hoje.", ["has"]),
            ],
          },
          {
            id: "dont",
            name: { en: "I don't", pt: "Eu não" },
            gaps: [
              gap("I ___ like math.", "Eu não gosto de matemática.", "don't", ["not", "no"]),
              gap("We ___ have homework today.", "Nós não temos lição de casa hoje.", "don't", ["not", "no"]),
              gap("They ___ study on Sunday.", "Eles não estudam no domingo.", "don't", ["not", "no"]),
              gap("You don't ___ a pen.", "Você não precisa de uma caneta.", "need", ["needs", "to need"]),
            ],
            builds: [
              build("I don't like exams.", "Eu não gosto de provas.", ["not"]),
              build("We don't have class today.", "Nós não temos aula hoje.", ["no"]),
              build("They don't live here.", "Eles não moram aqui.", ["not"]),
            ],
          },
          {
            id: "to_verb",
            name: { en: "I want to…", pt: "Eu quero…" },
            words: [w("learn", "aprender"), w("study", "estudar"), w("live", "morar"), w("go", "ir")],
            gaps: [
              gap("I want ___ study English.", "Eu quero estudar inglês.", "to", ["for", "of"]),
              gap("We need ___ go to the library.", "Nós precisamos ir à biblioteca.", "to", ["for", "of"]),
              gap("I like to ___.", "Eu gosto de ler.", "read", ["reads", "reading to"]),
            ],
            builds: [
              build("I want to learn English.", "Eu quero aprender inglês.", ["for"]),
              build("They need to study.", "Eles precisam estudar.", ["for"]),
              build("We like to walk to school.", "Nós gostamos de andar até a escola.", ["for"]),
            ],
          },
          {
            id: "places",
            name: { en: "My town", pt: "Minha cidade" },
            words: [
              w("city", "cidade"),
              w("beach", "praia"),
              w("park", "parque"),
              w("quiet", "tranquilo"),
              w("busy", "movimentado"),
              w("beautiful", "bonito"),
            ],
            gaps: [
              gap("There ___ a park near my house.", "Tem um parque perto da minha casa.", "is", ["are"]),
              gap("There ___ two beaches in my town.", "Tem duas praias na minha cidade.", "are", ["is"]),
            ],
            builds: [
              build("My city is big and busy.", "Minha cidade é grande e movimentada.", ["are"]),
              build("The park is quiet.", "O parque é tranquilo.", ["are"]),
              build("There is a library near the school.", "Tem uma biblioteca perto da escola.", ["are"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 11: Routines and feelings", pt: "Unidade 11: Rotinas e sentimentos" },
        lessons: [
          {
            id: "she_works",
            name: { en: "She works", pt: "Ela trabalha" },
            words: [w("always", "sempre"), w("never", "nunca"), w("every day", "todo dia"), w("at night", "à noite")],
            gaps: [
              gap("She ___ in a hospital.", "Ela trabalha em um hospital.", "works", ["work"]),
              gap("He ___ coffee every morning.", "Ele bebe café toda manhã.", "drinks", ["drink"]),
              gap("My mother ___ up at six.", "Minha mãe acorda às seis.", "wakes", ["wake"]),
              gap("He ___ to school by bus.", "Ele vai para a escola de ônibus.", "goes", ["go", "gos"]),
              gap("She ___ TV at night.", "Ela assiste TV à noite.", "watches", ["watch", "watchs"]),
            ],
            builds: [
              build("She works on Saturday.", "Ela trabalha no sábado.", ["work"]),
              build("He reads a book every night.", "Ele lê um livro toda noite.", ["read"]),
            ],
          },
          {
            id: "doesnt",
            name: { en: "He doesn't", pt: "Ele não" },
            words: [w("speak", "falar"), w("meat", "carne"), w("listen", "ouvir"), w("cook", "cozinhar")],
            gaps: [
              gap("She ___ like coffee.", "Ela não gosta de café.", "doesn't", ["don't"]),
              gap("He ___ work on Sunday.", "Ele não trabalha no domingo.", "doesn't", ["don't"]),
              gap("___ she live here?", "Ela mora aqui?", "Does", ["Do"]),
              gap("Yes, she ___.", "Sim, ela mora.", "does", ["do"]),
            ],
            builds: [
              build("He doesn't eat meat.", "Ele não come carne.", ["don't"]),
              build("Does she speak English?", "Ela fala inglês?", ["do"]),
            ],
          },
          {
            id: "contractions",
            name: { en: "I'm, you're", pt: "Formas curtas" },
            words: [
              w("I'm", "eu estou"),
              w("you're", "você está"),
              w("he's", "ele está"),
              w("she's", "ela está"),
              w("we're", "nós estamos"),
              w("they're", "eles estão"),
            ],
            gaps: [
              gap("___ tired.", "Estou cansado.", "I'm", ["Im", "I'am"]),
              gap("___ my friend.", "Ele é meu amigo.", "He's", ["Hes", "He'is"]),
              gap("___ from Brazil.", "Eles são do Brasil.", "They're", ["Theyre", "They'is"]),
            ],
            builds: [
              build("I'm very happy.", "Estou muito feliz.", ["I"]),
              build("She's my teacher.", "Ela é minha professora.", ["She"]),
              build("We're at home.", "Estamos em casa.", ["are"]),
            ],
          },
          {
            id: "emotions",
            name: { en: "More feelings", pt: "Mais sentimentos" },
            words: [
              w("excited", "animado"),
              w("nervous", "nervoso"),
              w("bored", "entediado"),
              w("worried", "preocupado"),
              w("scared", "com medo"),
              w("surprised", "surpreso"),
              w("calm", "calmo"),
            ],
            gaps: [gap("He is ___ of dogs.", "Ele tem medo de cachorros.", "scared", ["happy", "calm"])],
            builds: [
              build("I'm nervous about the exam.", "Estou nervoso com a prova.", ["of"]),
              build("She's bored at home.", "Ela está entediada em casa.", ["in"]),
            ],
          },
          {
            id: "how_feel",
            name: { en: "How do you feel?", pt: "Como você se sente?" },
            words: [w("feel", "sentir"), w("why", "por que"), w("because", "porque"), w("great", "ótimo")],
            gaps: [
              gap("I ___ tired.", "Eu me sinto cansado.", "feel", ["feels"]),
              gap("She ___ sad.", "Ela se sente triste.", "feels", ["feel"]),
              gap("Why ___ you angry?", "Por que você está bravo?", "are", ["is", "do"]),
            ],
            builds: [
              build("How do you feel?", "Como você se sente?", ["are"]),
              build("I feel great today.", "Eu me sinto ótimo hoje.", ["feels"]),
              build("I'm happy because it is Friday.", "Estou feliz porque é sexta-feira.", ["why"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 12: Travel and small talk", pt: "Unidade 12: Viagem e conversa" },
        lessons: [
          {
            id: "transport",
            name: { en: "Getting around", pt: "Como ir" },
            words: [
              w("car", "carro"),
              w("bike", "bicicleta"),
              w("plane", "avião"),
              w("boat", "barco"),
              w("taxi", "táxi"),
              w("subway", "metrô"),
              w("on foot", "a pé"),
            ],
            builds: [
              build("I go to work by bus.", "Eu vou para o trabalho de ônibus.", ["on"]),
              build("She goes to school on foot.", "Ela vai para a escola a pé.", ["by"]),
            ],
          },
          {
            id: "time",
            name: { en: "What time is it?", pt: "Que horas são?" },
            words: [
              w("o'clock", "em ponto"),
              w("half past", "e meia"),
              w("quarter past", "e quinze"),
              w("noon", "meio-dia"),
              w("midnight", "meia-noite"),
              w("hour", "hora"),
              w("minute", "minuto"),
            ],
            gaps: [
              gap("What time is ___?", "Que horas são?", "it", ["he", "she"]),
              gap("___ is three o'clock.", "São três horas.", "It", ["He", "She"]),
              gap("The train leaves ___ ten.", "O trem sai às dez.", "at", ["in", "on"]),
            ],
            builds: [
              build("What time is it?", "Que horas são?", ["are"]),
              build("It is seven o'clock.", "São sete horas.", ["are"]),
              build("The bus is at noon.", "O ônibus é ao meio-dia.", ["in"]),
            ],
          },
          {
            id: "can",
            name: { en: "I can", pt: "Eu sei, eu posso" },
            words: [w("drive", "dirigir"), w("ride", "andar de"), w("help", "ajudar"), w("come", "vir")],
            gaps: [
              gap("I ___ swim.", "Eu sei nadar.", "can", ["cans", "can to"]),
              gap("She can ___ English.", "Ela sabe falar inglês.", "speak", ["speaks", "to speak"]),
              gap("___ you drive?", "Você sabe dirigir?", "Can", ["Cans", "Is"]),
              gap("I ___ drive. I am ten!", "Eu não sei dirigir. Eu tenho dez anos!", "can't", ["can"]),
            ],
            builds: [
              build("I can ride a bike.", "Eu sei andar de bicicleta.", ["rides"]),
              build("Can you help me?", "Você pode me ajudar?", ["to"]),
              build("She can't come today.", "Ela não pode vir hoje.", ["cans"]),
            ],
          },
          {
            id: "directions",
            name: { en: "Turn left", pt: "Vire à esquerda" },
            words: [w("left", "esquerda"), w("right", "direita"), w("straight", "reto"), w("turn", "virar"), w("stop", "parar")],
            gaps: [
              gap("___ left at the bank.", "Vire à esquerda no banco.", "Turn", ["Turns", "To turn"]),
              gap("___ the door, please.", "Abra a porta, por favor.", "Open", ["Opens", "To open"]),
              gap("Go straight and ___ right.", "Siga reto e vire à direita.", "turn", ["turns"]),
            ],
            builds: [
              build("Take the first street on the left.", "Pegue a primeira rua à esquerda.", ["takes"]),
              build("Please sit down.", "Por favor, sente-se.", ["sits"]),
              build("Come with me.", "Venha comigo.", ["comes"]),
            ],
          },
          {
            id: "weather",
            name: { en: "The weather", pt: "O tempo" },
            words: [
              w("sunny", "ensolarado"),
              w("rainy", "chuvoso"),
              w("cloudy", "nublado"),
              w("windy", "com vento"),
              w("snow", "neve"),
              w("weather", "tempo"),
            ],
            gaps: [
              gap("___ is raining.", "Está chovendo.", "It", ["He", "She"]),
              gap("It is ___ today.", "Está ensolarado hoje.", "sunny", ["sun"]),
              gap("Is ___ cold outside?", "Está frio lá fora?", "it", ["he", "she"]),
            ],
            builds: [
              build("It is very hot today.", "Está muito quente hoje.", ["he"]),
              build("Is it raining?", "Está chovendo?", ["he"]),
              build("The weather is nice.", "O tempo está bom.", ["it"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 3: Stories and plans", pt: "Seção 3: Histórias e planos" },
    level: "A2+",
    units: [
      {
        name: { en: "Unit 13: People and online life", pt: "Unidade 13: Pessoas e vida online" },
        lessons: [
          {
            id: "looks",
            name: { en: "What do they look like?", pt: "Como eles são?" },
            words: [
              w("tall", "alto"),
              w("short", "baixo"),
              w("young", "jovem"),
              w("hair", "cabelo"),
              w("beard", "barba"),
              w("glasses", "óculos"),
              w("curly", "cacheado"),
            ],
            gaps: [
              gap("She ___ long hair.", "Ela tem cabelo comprido.", "has", ["have", "is"]),
              gap("He ___ tall and thin.", "Ele é alto e magro.", "is", ["has", "have"]),
            ],
            builds: [
              build("She has short black hair.", "Ela tem cabelo preto curto.", ["is"]),
              build("My brother is tall.", "Meu irmão é alto.", ["has"]),
              build("He wears glasses.", "Ele usa óculos.", ["wear"]),
            ],
          },
          {
            id: "personality",
            name: { en: "What are they like?", pt: "Como eles são por dentro?" },
            words: [
              w("kind", "gentil"),
              w("funny", "engraçado"),
              w("shy", "tímido"),
              w("smart", "inteligente"),
              w("lazy", "preguiçoso"),
              w("friendly", "simpático"),
            ],
            gaps: [gap("She is ___ and friendly.", "Ela é inteligente e simpática.", "smart", ["lazy", "shy"])],
            builds: [
              build("My sister is very funny.", "Minha irmã é muito engraçada.", ["has"]),
              build("He is shy but kind.", "Ele é tímido, mas gentil.", ["are"]),
            ],
          },
          {
            id: "internet",
            name: { en: "Online", pt: "Na internet" },
            words: [
              w("phone", "celular"),
              w("website", "site"),
              w("password", "senha"),
              w("message", "mensagem"),
              w("email", "e-mail"),
              w("download", "baixar"),
              w("app", "aplicativo"),
            ],
            builds: [
              build("I send a message to my friend.", "Eu mando uma mensagem para o meu amigo.", ["for"]),
              build("What is your password?", "Qual é a sua senha?", ["my"]),
              build("Download the app.", "Baixe o aplicativo.", ["downloads"]),
            ],
          },
          {
            id: "compound",
            name: { en: "Bus stop, phone number", pt: "Ponto de ônibus, número de telefone" },
            words: [w("birthday", "aniversário"), w("party", "festa"), w("stop", "ponto"), w("number", "número")],
            builds: [
              build("a bus stop", "um ponto de ônibus", ["of"]),
              build("my birthday party", "minha festa de aniversário", ["of"]),
              build("a coffee cup", "uma xícara de café", ["of"]),
              build("the train station", "a estação de trem", ["of"]),
              build("What is your phone number?", "Qual é o seu número de telefone?", ["of"]),
            ],
          },
          {
            id: "be_or_do",
            name: { en: "Are you or do you?", pt: "Are you ou do you?" },
            gaps: [
              gap("___ you a student?", "Você é aluno?", "Are", ["Do"]),
              gap("___ you like pizza?", "Você gosta de pizza?", "Do", ["Are"]),
              gap("___ she work here?", "Ela trabalha aqui?", "Does", ["Is"]),
              gap("___ he tired?", "Ele está cansado?", "Is", ["Does"]),
              gap("___ they live in Rio?", "Eles moram no Rio?", "Do", ["Are"]),
              gap("___ it cold today?", "Está frio hoje?", "Is", ["Does"]),
            ],
            builds: [
              build("Are you online now?", "Você está online agora?", ["do"]),
              build("Do you have a computer?", "Você tem um computador?", ["are"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 14: Stories and memories", pt: "Unidade 14: Histórias e lembranças" },
        lessons: [
          {
            id: "was_were",
            name: { en: "I was, we were", pt: "Eu estava, nós estávamos" },
            words: [w("yesterday", "ontem"), w("last night", "ontem à noite"), w("last week", "semana passada"), w("ago", "atrás")],
            gaps: [
              gap("I ___ tired yesterday.", "Eu estava cansado ontem.", "was", ["were", "am"]),
              gap("They ___ at the beach.", "Eles estavam na praia.", "were", ["was"]),
              gap("She ___ my teacher two years ago.", "Ela foi minha professora dois anos atrás.", "was", ["were"]),
              gap("___ you at home last night?", "Você estava em casa ontem à noite?", "Were", ["Was"]),
            ],
            builds: [
              build("We were happy.", "Nós estávamos felizes.", ["was"]),
              build("It was a great day.", "Foi um ótimo dia.", ["were"]),
            ],
          },
          {
            id: "past_regular",
            name: { en: "I played, I watched", pt: "Eu joguei, eu assisti" },
            gaps: [
              gap("I ___ my friend yesterday.", "Eu visitei meu amigo ontem.", "visited", ["visit", "visits"]),
              gap("She ___ TV last night.", "Ela assistiu TV ontem à noite.", "watched", ["watch", "watches"]),
              gap("We ___ soccer on Sunday.", "Nós jogamos futebol no domingo.", "played", ["play", "plays"]),
              gap("He ___ to the store.", "Ele andou até a loja.", "walked", ["walk", "walks"]),
            ],
            builds: [
              build("I cooked dinner last night.", "Eu cozinhei o jantar ontem à noite.", ["cook"]),
              build("They studied for the exam.", "Eles estudaram para a prova.", ["study"]),
            ],
          },
          {
            id: "past_irregular",
            name: { en: "I went, I saw", pt: "Eu fui, eu vi" },
            words: [w("went", "fui"), w("ate", "comi"), w("saw", "vi"), w("had", "tive"), w("made", "fiz"), w("came", "vim")],
            gaps: [
              gap("Yesterday I ___ to the park.", "Ontem eu fui ao parque.", "went", ["go", "goed"]),
              gap("We ___ pizza last night.", "Nós comemos pizza ontem à noite.", "ate", ["eat", "eated"]),
              gap("She ___ a movie.", "Ela viu um filme.", "saw", ["see", "seed"]),
            ],
            builds: [
              build("I went to the beach last week.", "Eu fui à praia semana passada.", ["go"]),
              build("He had a dog.", "Ele tinha um cachorro.", ["has"]),
              build("We saw a bird.", "Nós vimos um pássaro.", ["see"]),
            ],
          },
          {
            id: "did_you",
            name: { en: "Did you…?", pt: "Você…? (passado)" },
            gaps: [
              gap("___ you go to school yesterday?", "Você foi à escola ontem?", "Did", ["Do", "Were"]),
              gap("No, I ___ go.", "Não, eu não fui.", "didn't", ["don't", "not"]),
              gap("What ___ you eat?", "O que você comeu?", "did", ["were", "do"]),
              gap("Did she ___ the movie?", "Ela viu o filme?", "see", ["saw", "sees"]),
            ],
            builds: [
              build("Did you sleep well?", "Você dormiu bem?", ["slept"]),
              build("I didn't see him.", "Eu não o vi.", ["saw"]),
              build("Where did you go?", "Aonde você foi?", ["went"]),
            ],
          },
          {
            id: "storytelling",
            name: { en: "Telling a story", pt: "Contando uma história" },
            words: [
              w("first", "primeiro"),
              w("then", "depois"),
              w("after that", "depois disso"),
              w("finally", "finalmente"),
              w("suddenly", "de repente"),
              w("one day", "um dia"),
            ],
            builds: [
              build("One day I found a cat.", "Um dia eu encontrei um gato.", ["find"]),
              build("Then we went home.", "Depois nós fomos para casa.", ["go"]),
              build("Suddenly it started to rain.", "De repente começou a chover.", ["starts"]),
              build("Finally we arrived.", "Finalmente nós chegamos.", ["arrive"]),
            ],
          },
          {
            id: "have_ever",
            name: { en: "Have you ever…?", pt: "Você já…?" },
            words: [w("ever", "já"), w("never", "nunca"), w("snow", "neve"), w("abroad", "no exterior")],
            gaps: [
              gap("I have ___ to London.", "Eu já fui a Londres.", "been", ["be", "was"]),
              gap("___ you ever seen snow?", "Você já viu neve?", "Have", ["Did", "Do"]),
              gap("She has ___ this book.", "Ela já leu este livro.", "read", ["reads", "reading"]),
              gap("We ___ never eaten sushi.", "Nós nunca comemos sushi.", "have", ["has"]),
            ],
            builds: [
              build("I have never been to Paris.", "Eu nunca fui a Paris.", ["was"]),
              build("Have you ever eaten sushi?", "Você já comeu sushi?", ["ate"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 15: Opinions and plans", pt: "Unidade 15: Opiniões e planos" },
        lessons: [
          {
            id: "comparatives",
            name: { en: "Bigger, better", pt: "Maior, melhor" },
            words: [w("fast", "rápido"), w("slow", "lento"), w("easy", "fácil"), w("difficult", "difícil")],
            gaps: [
              gap("A car is ___ than a bike.", "Um carro é mais rápido que uma bicicleta.", "faster", ["fast", "more fast"]),
              gap("My brother is ___ than me.", "Meu irmão é mais alto que eu.", "taller", ["tall", "more tall"]),
              gap("This book is ___ than that one.", "Este livro é melhor que aquele.", "better", ["gooder", "more good"]),
              gap("Rio is ___ than my town.", "O Rio é maior que a minha cidade.", "bigger", ["biger", "more big"]),
            ],
            builds: [
              build("The train is faster than the bus.", "O trem é mais rápido que o ônibus.", ["more"]),
              build("Today is colder than yesterday.", "Hoje está mais frio que ontem.", ["more"]),
            ],
          },
          {
            id: "superlatives",
            name: { en: "The biggest, the best", pt: "O maior, o melhor" },
            gaps: [
              gap("This is the ___ day of my life.", "Este é o melhor dia da minha vida.", "best", ["better", "goodest"]),
              gap("She is the ___ student in the class.", "Ela é a aluna mais inteligente da turma.", "smartest", ["smarter", "most smart"]),
              gap("It is the ___ city in Brazil.", "É a maior cidade do Brasil.", "biggest", ["bigger", "most big"]),
              gap("It is the most ___ movie.", "É o filme mais interessante.", "interesting", ["interestinger", "interestingest"]),
            ],
            builds: [
              build("This is the best pizza.", "Esta é a melhor pizza.", ["better"]),
              build("He is the youngest in the family.", "Ele é o mais novo da família.", ["younger"]),
            ],
          },
          {
            id: "going_to",
            name: { en: "I'm going to", pt: "Eu vou" },
            words: [w("tonight", "hoje à noite"), w("next year", "ano que vem"), w("tomorrow", "amanhã"), w("plan", "plano")],
            gaps: [
              gap("I'm ___ to visit my aunt.", "Eu vou visitar minha tia.", "going", ["go", "goes"]),
              gap("We are going ___ travel next year.", "Nós vamos viajar ano que vem.", "to", ["for", "at"]),
              gap("She is going to ___ a new phone.", "Ela vai comprar um celular novo.", "buy", ["buys", "bought"]),
            ],
            builds: [
              build("I'm going to study tonight.", "Eu vou estudar hoje à noite.", ["will"]),
              build("They are going to play soccer.", "Eles vão jogar futebol.", ["plays"]),
            ],
          },
          {
            id: "will",
            name: { en: "I will", pt: "Eu vou (decidir agora)" },
            words: [w("maybe", "talvez"), w("think", "achar"), w("later", "mais tarde"), w("sure", "com certeza")],
            gaps: [
              gap("I think it ___ rain tomorrow.", "Eu acho que vai chover amanhã.", "will", ["is", "does"]),
              gap("Don't worry, I ___ help you.", "Não se preocupe, eu te ajudo.", "will", ["am", "does"]),
              gap("Maybe she ___ come.", "Talvez ela venha.", "will", ["is", "does"]),
            ],
            builds: [
              build("I will call you later.", "Eu te ligo mais tarde.", ["going"]),
              build("It will be sunny tomorrow.", "Vai fazer sol amanhã.", ["is"]),
            ],
          },
          {
            id: "opinions",
            name: { en: "I think…", pt: "Eu acho…" },
            words: [
              w("I think", "eu acho"),
              w("I agree", "eu concordo"),
              w("I disagree", "eu discordo"),
              w("in my opinion", "na minha opinião"),
              w("favorite", "favorito"),
            ],
            gaps: [
              gap("I ___ with you.", "Eu concordo com você.", "agree", ["agrees"]),
              gap("What is your ___ movie?", "Qual é o seu filme favorito?", "favorite", ["opinion", "think"]),
            ],
            builds: [
              build("I think English is fun.", "Eu acho que inglês é divertido.", ["thinks"]),
              build("In my opinion, the movie was great.", "Na minha opinião, o filme foi ótimo.", ["is"]),
            ],
          },
          {
            id: "then_now",
            name: { en: "Yesterday, today, tomorrow", pt: "Ontem, hoje, amanhã" },
            gaps: [
              gap("Yesterday I ___ tired.", "Ontem eu estava cansado.", "was", ["am", "will be"]),
              gap("Now I ___ happy.", "Agora eu estou feliz.", "am", ["was", "will be"]),
              gap("Tomorrow I ___ travel.", "Amanhã eu vou viajar.", "will", ["was", "am"]),
              gap("Last year we ___ in Rio.", "Ano passado nós moramos no Rio.", "lived", ["live", "will live"]),
              gap("Next year we ___ live in Lisbon.", "Ano que vem nós vamos morar em Lisboa.", "will", ["did", "are"]),
            ],
            builds: [build("I was sad, but now I am happy.", "Eu estava triste, mas agora estou feliz.", ["will"])],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 4: Trips and surprises", pt: "Seção 4: Viagens e surpresas" },
    level: "B1",
    units: [
      {
        name: { en: "Unit 16: Holidays", pt: "Unidade 16: Férias" },
        lessons: [
          {
            id: "holiday_words",
            name: { en: "Going on vacation", pt: "Saindo de férias" },
            words: [
              w("vacation", "férias"),
              w("suitcase", "mala"),
              w("passport", "passaporte"),
              w("flight", "voo"),
              w("luggage", "bagagem"),
              w("souvenir", "lembrancinha"),
              w("sightseeing", "passeio turístico"),
            ],
            builds: [
              build("I packed my suitcase.", "Eu fiz a minha mala.", ["pack"]),
              build("Our flight was late.", "Nosso voo atrasou.", ["is"]),
            ],
          },
          {
            id: "past_review",
            name: { en: "What did you do?", pt: "O que você fez?" },
            gaps: [
              gap("We ___ to Bahia last summer.", "Nós fomos para a Bahia no verão passado.", "went", ["goed", "gone"]),
              gap("I ___ a lot of photos.", "Eu tirei muitas fotos.", "took", ["taked", "taken"]),
              gap("She ___ a nice hotel.", "Ela encontrou um hotel legal.", "found", ["finded", "find"]),
              gap("They ___ the sea for the first time.", "Eles viram o mar pela primeira vez.", "saw", ["seen", "seed"]),
              gap("I ___ my passport at home!", "Eu deixei meu passaporte em casa!", "left", ["leaved", "leave"]),
            ],
            builds: [
              build("We stayed in a small hotel.", "Nós ficamos em um hotel pequeno.", ["stay"]),
              build("I bought a souvenir for my mother.", "Eu comprei uma lembrancinha para a minha mãe.", ["buyed"]),
            ],
          },
          {
            id: "past_review2",
            name: { en: "I flew, I swam", pt: "Eu voei, eu nadei" },
            words: [w("brought", "trouxe"), w("flew", "voei"), w("swam", "nadei"), w("slept", "dormi"), w("spent", "gastei"), w("lost", "perdi")],
            gaps: [
              gap("We ___ to Lisbon.", "Nós voamos para Lisboa.", "flew", ["flied", "flown"]),
              gap("I ___ all my money.", "Eu gastei todo o meu dinheiro.", "spent", ["spended", "spend"]),
              gap("He ___ his phone on the beach.", "Ele perdeu o celular na praia.", "lost", ["losed", "lose"]),
            ],
            builds: [
              build("We swam in the sea.", "Nós nadamos no mar.", ["swimmed"]),
              build("I slept on the plane.", "Eu dormi no avião.", ["sleeped"]),
            ],
          },
          {
            id: "prep_questions",
            name: { en: "Who with? Where from?", pt: "Com quem? De onde?" },
            gaps: [
              gap("Who did you travel ___?", "Com quem você viajou?", "with", ["to", "of"]),
              gap("Where are you ___?", "De onde você é?", "from", ["of", "in"]),
              gap("What are you looking ___?", "O que você está procurando?", "for", ["to", "of"]),
              gap("Who is this gift ___?", "Para quem é este presente?", "for", ["to", "with"]),
              gap("What are you talking ___?", "Do que você está falando?", "about", ["of", "on"]),
            ],
            builds: [
              build("Where are you from?", "De onde você é?", ["of"]),
              build("Who did you go with?", "Com quem você foi?", ["went"]),
              build("What are you waiting for?", "O que você está esperando?", ["to"]),
            ],
          },
          {
            id: "hotel",
            name: { en: "At the hotel", pt: "No hotel" },
            words: [
              w("reservation", "reserva"),
              w("room", "quarto"),
              w("key", "chave"),
              w("reception", "recepção"),
              w("towel", "toalha"),
              w("breakfast", "café da manhã"),
            ],
            gaps: [gap("Could I ___ the key, please?", "Eu poderia pegar a chave, por favor?", "have", ["has", "having"])],
            builds: [
              build("I have a reservation.", "Eu tenho uma reserva.", ["has"]),
              build("Is breakfast included?", "O café da manhã está incluído?", ["include"]),
              build("Could I have another towel?", "Eu poderia ter outra toalha?", ["other"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 17: Incidents", pt: "Unidade 17: Imprevistos" },
        lessons: [
          {
            id: "problems",
            name: { en: "Problems", pt: "Problemas" },
            words: [
              w("accident", "acidente"),
              w("broken", "quebrado"),
              w("stolen", "roubado"),
              w("police", "polícia"),
              w("emergency", "emergência"),
              w("injured", "ferido"),
            ],
            builds: [
              build("My phone is broken.", "Meu celular está quebrado.", ["break"]),
              build("Call the police!", "Chame a polícia!", ["calls"]),
            ],
          },
          {
            id: "was_doing",
            name: { en: "I was walking", pt: "Eu estava andando" },
            gaps: [
              gap("I ___ walking when it started to rain.", "Eu estava andando quando começou a chover.", "was", ["were", "am"]),
              gap("They ___ sleeping when the phone rang.", "Eles estavam dormindo quando o telefone tocou.", "were", ["was"]),
              gap("What ___ you doing?", "O que você estava fazendo?", "were", ["was", "did"]),
              gap("She was ___ dinner.", "Ela estava fazendo o jantar.", "making", ["make", "made"]),
            ],
            builds: [
              build("I was driving to work.", "Eu estava dirigindo para o trabalho.", ["drove"]),
              build("The lights went out.", "As luzes se apagaram.", ["go"]),
            ],
          },
          {
            id: "passive_intro",
            name: { en: "It was stolen", pt: "Foi roubado" },
            words: [w("steal", "roubar"), w("build", "construir"), w("break", "quebrar"), w("find", "encontrar")],
            gaps: [
              gap("My bike was ___ yesterday.", "Minha bicicleta foi roubada ontem.", "stolen", ["stole", "steal"]),
              gap("The window was ___ by the ball.", "A janela foi quebrada pela bola.", "broken", ["broke", "break"]),
              gap("English is ___ in many countries.", "O inglês é falado em muitos países.", "spoken", ["spoke", "speak"]),
              gap("This house ___ built in 1950.", "Esta casa foi construída em 1950.", "was", ["were", "is"]),
            ],
            builds: [
              build("My bag was stolen.", "Minha bolsa foi roubada.", ["stole"]),
              build("The car was found by the police.", "O carro foi encontrado pela polícia.", ["founded"]),
              build("The museum is visited by many people.", "O museu é visitado por muitas pessoas.", ["visits"]),
            ],
          },
          {
            id: "what_happened",
            name: { en: "What happened?", pt: "O que aconteceu?" },
            words: [w("happen", "acontecer"), w("fault", "culpa"), w("wallet", "carteira"), w("hurt", "machucado")],
            gaps: [
              gap("What ___?", "O que aconteceu?", "happened", ["happen", "happens"]),
              gap("Is anyone ___?", "Alguém se machucou?", "hurt", ["hurted", "hurts"]),
              gap("I ___ my wallet.", "Eu perdi a minha carteira.", "lost", ["losed", "lose"]),
            ],
            builds: [
              build("I fell off my bike.", "Eu caí da bicicleta.", ["fall"]),
              build("Somebody took my bag.", "Alguém pegou a minha bolsa.", ["taked"]),
              build("Don't worry, it's not your fault.", "Não se preocupe, não é culpa sua.", ["isn't"]),
            ],
          },
          {
            id: "doctor",
            name: { en: "At the doctor", pt: "No médico" },
            words: [
              w("headache", "dor de cabeça"),
              w("fever", "febre"),
              w("cough", "tosse"),
              w("medicine", "remédio"),
              w("pharmacy", "farmácia"),
              w("appointment", "consulta"),
            ],
            gaps: [gap("I ___ a fever.", "Eu estou com febre.", "have", ["am", "has"])],
            builds: [
              build("I have a headache.", "Estou com dor de cabeça.", ["am"]),
              build("Take this medicine twice a day.", "Tome este remédio duas vezes por dia.", ["takes"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 5: At work", pt: "Seção 5: No trabalho" },
    level: "B1",
    units: [
      {
        name: { en: "Unit 18: Technology and the office", pt: "Unidade 18: Tecnologia e escritório" },
        lessons: [
          {
            id: "office_tech",
            name: { en: "Office things", pt: "Coisas do escritório" },
            words: [
              w("printer", "impressora"),
              w("screen", "tela"),
              w("keyboard", "teclado"),
              w("file", "arquivo"),
              w("folder", "pasta"),
              w("laptop", "notebook"),
              w("update", "atualização"),
            ],
            builds: [
              build("The printer is not working.", "A impressora não está funcionando.", ["work"]),
              build("Save the file in this folder.", "Salve o arquivo nesta pasta.", ["saves"]),
            ],
          },
          {
            id: "phrasal_verbs",
            name: { en: "Log in, look for", pt: "Entrar, procurar" },
            words: [
              w("log in", "entrar no sistema"),
              w("log out", "sair do sistema"),
              w("set up", "configurar"),
              w("sign up", "inscrever-se"),
              w("look for", "procurar"),
            ],
            gaps: [
              gap("I'm looking ___ my keys.", "Estou procurando as minhas chaves.", "for", ["to", "of"]),
              gap("Sign ___ for the course here.", "Inscreva-se no curso aqui.", "up", ["on", "of"]),
              gap("Can you set ___ my new phone?", "Você pode configurar meu celular novo?", "up", ["on", "of"]),
            ],
            builds: [
              build("I need to log in.", "Eu preciso entrar no sistema.", ["on"]),
              build("She is looking for a new job.", "Ela está procurando um emprego novo.", ["to"]),
            ],
          },
          {
            id: "separable",
            name: { en: "Turn it off", pt: "Desligue isso" },
            words: [
              w("turn on", "ligar"),
              w("turn off", "desligar"),
              w("fill in", "preencher"),
              w("print out", "imprimir"),
              w("pick up", "buscar"),
            ],
            gaps: [
              gap("Please turn ___ the lights.", "Por favor, apague as luzes.", "off", ["of", "out"]),
              gap("Pick ___ up at eight.", "Me pegue às oito.", "me", ["I", "my"]),
            ],
            builds: [
              either("Turn off the computer.", "Turn the computer off.", "Desligue o computador."),
              either("Please fill in this form.", "Please fill this form in.", "Por favor, preencha este formulário."),
              either("Can you print out the report?", "Can you print the report out?", "Você pode imprimir o relatório?"),
              build("Turn it on.", "Ligue isso.", ["off"]),
            ],
          },
          {
            id: "office_tasks",
            name: { en: "Tasks at work", pt: "Tarefas no trabalho" },
            words: [
              w("report", "relatório"),
              w("deadline", "prazo"),
              w("schedule", "agenda"),
              w("task", "tarefa"),
              w("colleague", "colega de trabalho"),
              w("team", "equipe"),
            ],
            builds: [
              build("I have to finish the report today.", "Eu tenho que terminar o relatório hoje.", ["has"]),
              build("The deadline is on Friday.", "O prazo é na sexta-feira.", ["in"]),
              build("Can you send me the schedule?", "Você pode me mandar a agenda?", ["to"]),
            ],
          },
          {
            id: "have_to",
            name: { en: "I have to", pt: "Eu tenho que" },
            words: [w("client", "cliente"), w("tie", "gravata"), w("uniform", "uniforme"), w("early", "cedo")],
            gaps: [
              gap("I ___ to work tomorrow.", "Eu tenho que trabalhar amanhã.", "have", ["has", "must"]),
              gap("She ___ to finish it today.", "Ela tem que terminar isso hoje.", "has", ["have"]),
              gap("You don't ___ to come.", "Você não precisa vir.", "have", ["has"]),
              gap("Do we have ___ wear a tie?", "Nós temos que usar gravata?", "to", ["for", "of"]),
            ],
            builds: [
              build("We have to call the client.", "Nós temos que ligar para o cliente.", ["has"]),
              build("He doesn't have to work on Saturday.", "Ele não precisa trabalhar no sábado.", ["has"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 19: Shopping", pt: "Unidade 19: Compras" },
        lessons: [
          {
            id: "shop_words",
            name: { en: "In the shop", pt: "Na loja" },
            words: [
              w("discount", "desconto"),
              w("receipt", "recibo"),
              w("sale", "liquidação"),
              w("cashier", "caixa"),
              w("fitting room", "provador"),
              w("refund", "reembolso"),
            ],
            builds: [
              build("Can I have a receipt?", "Pode me dar o recibo?", ["receive"]),
              build("Everything is on sale.", "Tudo está em liquidação.", ["in"]),
            ],
          },
          {
            id: "try_on",
            name: { en: "Try it on", pt: "Experimente" },
            words: [
              w("try on", "experimentar"),
              w("take back", "devolver"),
              w("put on", "vestir"),
              w("take off", "tirar"),
              w("coat", "casaco"),
            ],
            gaps: [
              gap("Can I try it ___?", "Posso experimentar?", "on", ["in", "at"]),
              gap("Take ___ your shoes, please.", "Tire os sapatos, por favor.", "off", ["of", "out"]),
            ],
            builds: [
              either("Can I try on this jacket?", "Can I try this jacket on?", "Posso experimentar esta jaqueta?"),
              either("I want to take back these shoes.", "I want to take these shoes back.", "Quero devolver estes sapatos."),
              either("Put on your coat.", "Put your coat on.", "Vista o seu casaco."),
              build("Try it on.", "Experimente.", ["off"]),
            ],
          },
          {
            id: "online_shopping",
            name: { en: "Shopping online", pt: "Compras pela internet" },
            words: [
              w("order", "pedido"),
              w("delivery", "entrega"),
              w("cart", "carrinho"),
              w("shipping", "frete"),
              w("track", "rastrear"),
              w("return", "devolução"),
            ],
            builds: [
              build("My order hasn't arrived yet.", "Meu pedido ainda não chegou.", ["didn't"]),
              build("I added it to my cart.", "Eu coloquei no meu carrinho.", ["add"]),
              build("Delivery is free.", "A entrega é grátis.", ["are"]),
            ],
          },
          {
            id: "how_much",
            name: { en: "How much? How many?", pt: "Quanto? Quantos?" },
            gaps: [
              gap("How ___ does it cost?", "Quanto custa?", "much", ["many"]),
              gap("How ___ shirts do you want?", "Quantas camisas você quer?", "many", ["much"]),
              gap("How much ___ these shoes?", "Quanto custam estes sapatos?", "are", ["is"]),
              gap("How much ___ this bag?", "Quanto custa esta bolsa?", "is", ["are"]),
            ],
            builds: [
              build("How many do you need?", "De quantos você precisa?", ["much"]),
              build("How much money do you have?", "Quanto dinheiro você tem?", ["many"]),
            ],
          },
          {
            id: "complaints",
            name: { en: "Something is wrong", pt: "Algo está errado" },
            words: [
              w("wrong", "errado"),
              w("damaged", "danificado"),
              w("exchange", "trocar"),
              w("manager", "gerente"),
              w("complaint", "reclamação"),
            ],
            gaps: [gap("The box was ___.", "A caixa estava danificada.", "damaged", ["damage", "damaging"])],
            builds: [
              build("This is the wrong size.", "Este é o tamanho errado.", ["a"]),
              build("I would like to exchange it.", "Eu gostaria de trocar.", ["for"]),
              build("Can I speak to the manager?", "Posso falar com o gerente?", ["at"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 20: Business and communication", pt: "Unidade 20: Negócios e comunicação" },
        lessons: [
          {
            id: "meetings",
            name: { en: "Meetings", pt: "Reuniões" },
            words: [
              w("agenda", "pauta"),
              w("presentation", "apresentação"),
              w("call", "ligação"),
              w("question", "pergunta"),
              w("idea", "ideia"),
              w("notes", "anotações"),
            ],
            builds: [
              build("Let's start the meeting.", "Vamos começar a reunião.", ["starts"]),
              build("I have a question.", "Eu tenho uma pergunta.", ["ask"]),
            ],
          },
          {
            id: "emails",
            name: { en: "Emails", pt: "E-mails" },
            words: [
              w("dear", "prezado"),
              w("regards", "atenciosamente"),
              w("attachment", "anexo"),
              w("reply", "resposta"),
              w("subject", "assunto"),
              w("forward", "encaminhar"),
            ],
            gaps: [gap("Thank you ___ your email.", "Obrigado pelo seu e-mail.", "for", ["to", "of"])],
            builds: [
              build("Please find the file attached.", "Segue o arquivo em anexo.", ["attachment"]),
              build("Thank you for your reply.", "Obrigado pela sua resposta.", ["to"]),
              build("I look forward to hearing from you.", "Aguardo o seu retorno.", ["hear"]),
            ],
          },
          {
            id: "phone_calls",
            name: { en: "On the phone", pt: "Ao telefone" },
            words: [w("hold on", "aguardar"), w("call back", "retornar a ligação"), w("busy", "ocupado"), w("leave a message", "deixar recado")],
            gaps: [
              gap("Who is ___, please?", "Quem está falando, por favor?", "calling", ["call", "calls"]),
              gap("Can I ___ a message?", "Posso deixar um recado?", "leave", ["live", "let"]),
            ],
            builds: [
              build("Hold on, please.", "Aguarde, por favor.", ["off"]),
              build("I'll call you back.", "Eu te ligo de volta.", ["will"]),
              build("Could you call me back later?", "Você poderia me ligar mais tarde?", ["to"]),
            ],
          },
          {
            id: "was_going_to",
            name: { en: "I was going to", pt: "Eu ia" },
            words: [w("forget", "esquecer"), w("change", "mudar"), w("cancel", "cancelar"), w("postpone", "adiar")],
            gaps: [
              gap("I ___ going to call you, but I forgot.", "Eu ia te ligar, mas esqueci.", "was", ["am", "were"]),
              gap("We were going ___ meet, but it rained.", "Nós íamos nos encontrar, mas choveu.", "to", ["for", "of"]),
              gap("She was going to ___ the report.", "Ela ia mandar o relatório.", "send", ["sent", "sends"]),
            ],
            builds: [
              build("I was going to tell you.", "Eu ia te contar.", ["told"]),
              build("They were going to travel, but they got sick.", "Eles iam viajar, mas ficaram doentes.", ["was"]),
              build("What were you going to say?", "O que você ia dizer?", ["was"]),
            ],
          },
          {
            id: "polite_work",
            name: { en: "Could you…?", pt: "Você poderia…?" },
            words: [w("suggestion", "sugestão"), w("available", "disponível"), w("invite", "convidar"), w("join", "participar")],
            gaps: [
              gap("___ you send me the report?", "Você poderia me mandar o relatório?", "Could", ["Do", "Are"]),
              gap("I ___ like a coffee, please.", "Eu gostaria de um café, por favor.", "would", ["will", "am"]),
              gap("Would you ___ to join us?", "Você gostaria de participar com a gente?", "like", ["likes", "liking"]),
            ],
            builds: [
              build("Could you help me with this?", "Você poderia me ajudar com isto?", ["can"]),
              build("I would like to make a suggestion.", "Eu gostaria de fazer uma sugestão.", ["will"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 6: Everyday life", pt: "Seção 6: Vida cotidiana" },
    level: "B1",
    units: [
      {
        name: { en: "Unit 21: Traveling alone", pt: "Unidade 21: Viajando sozinho" },
        lessons: [
          {
            id: "solo_trip",
            name: { en: "A trip on my own", pt: "Uma viagem sozinho" },
            words: [w("alone", "sozinho"), w("backpack", "mochila"), w("hostel", "albergue"), w("adventure", "aventura"), w("guide", "guia")],
            builds: [
              build("I like traveling alone.", "Eu gosto de viajar sozinho.", ["travel"]),
              build("I stayed in a hostel.", "Eu fiquei em um albergue.", ["stay"]),
            ],
          },
          {
            id: "getting_lost",
            name: { en: "I think I'm lost", pt: "Acho que estou perdido" },
            words: [w("corner", "esquina"), w("block", "quarteirão"), w("sign", "placa"), w("far", "longe")],
            gaps: [
              gap("Excuse me, how do I ___ to the museum?", "Com licença, como eu chego ao museu?", "get", ["got", "gets"]),
              gap("It's two blocks ___ here.", "Fica a dois quarteirões daqui.", "from", ["of", "to"]),
            ],
            builds: [
              build("I think I'm lost.", "Acho que estou perdido.", ["am"]),
              build("Turn right at the corner.", "Vire à direita na esquina.", ["in"]),
            ],
          },
          {
            id: "should",
            name: { en: "You should…", pt: "Você deveria…" },
            words: [w("advice", "conselho"), w("safe", "seguro"), w("dangerous", "perigoso"), w("careful", "cuidadoso")],
            gaps: [
              gap("You ___ take a map.", "Você deveria levar um mapa.", "should", ["shoulds", "should to"]),
              gap("You should ___ your passport safe.", "Você deveria manter seu passaporte seguro.", "keep", ["keeps", "to keep"]),
              gap("You ___ walk alone at night.", "Você não deveria andar sozinho à noite.", "shouldn't", ["don't should", "not should"]),
            ],
            builds: [
              build("You should try the local food.", "Você deveria provar a comida local.", ["to"]),
              build("Should I take a taxi?", "Eu deveria pegar um táxi?", ["Do"]),
            ],
          },
          {
            id: "travel_tips",
            name: { en: "If it rains…", pt: "Se chover…" },
            words: [w("castle", "castelo"), w("sunrise", "nascer do sol"), w("view", "vista"), w("tip", "dica")],
            gaps: [
              gap("If it rains, I ___ stay at the hostel.", "Se chover, eu vou ficar no albergue.", "will", ["would", "am"]),
              gap("If you ___ up early, you will see the sunrise.", "Se você acordar cedo, vai ver o nascer do sol.", "get", ["got", "will get"]),
              gap("I'll call you if I ___ lost.", "Eu te ligo se eu me perder.", "get", ["will get", "got"]),
            ],
            builds: [
              build("If I have time, I will visit the castle.", "Se eu tiver tempo, vou visitar o castelo.", ["would"]),
              build("You will love it if you go.", "Você vai amar se for.", ["would"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 22: Chores", pt: "Unidade 22: Tarefas de casa" },
        lessons: [
          {
            id: "chores_words",
            name: { en: "Housework", pt: "Trabalho de casa" },
            words: [
              w("do the dishes", "lavar a louça"),
              w("do the laundry", "lavar a roupa"),
              w("vacuum", "aspirar"),
              w("make the bed", "arrumar a cama"),
              w("take out the trash", "levar o lixo para fora"),
              w("sweep", "varrer"),
              w("iron", "passar roupa"),
            ],
            builds: [
              build("I do the dishes after dinner.", "Eu lavo a louça depois do jantar.", ["make"]),
              build("It's your turn to take out the trash.", "É a sua vez de levar o lixo para fora.", ["you"]),
            ],
          },
          {
            id: "make_or_do",
            name: { en: "Make or do?", pt: "Make ou do?" },
            gaps: [
              gap("Can you ___ the bed?", "Você pode arrumar a cama?", "make", ["do"]),
              gap("I ___ my homework every day.", "Eu faço a minha lição de casa todo dia.", "do", ["make"]),
              gap("Don't ___ a mess!", "Não faça bagunça!", "make", ["do"]),
              gap("She ___ the laundry on Sundays.", "Ela lava a roupa aos domingos.", "does", ["makes"]),
              gap("He ___ dinner for us.", "Ele fez o jantar para nós.", "made", ["did"]),
            ],
            builds: [
              build("I made a cake.", "Eu fiz um bolo.", ["did"]),
              build("We did the shopping.", "Nós fizemos as compras.", ["made"]),
            ],
          },
          {
            id: "already_yet",
            name: { en: "Already, yet, just", pt: "Já, ainda, acabou de" },
            words: [w("already", "já"), w("yet", "ainda"), w("just", "acabou de"), w("clean", "limpo")],
            gaps: [
              gap("I have ___ cleaned the kitchen.", "Eu já limpei a cozinha.", "already", ["yet"]),
              gap("Have you done the dishes ___?", "Você já lavou a louça?", "yet", ["already"]),
              gap("I haven't finished ___.", "Eu ainda não terminei.", "yet", ["already"]),
              gap("She has ___ washed the car.", "Ela acabou de lavar o carro.", "just", ["yet"]),
            ],
            builds: [
              build("Have you made your bed yet?", "Você já arrumou a sua cama?", ["already"]),
              build("I've already done it.", "Eu já fiz isso.", ["yet"]),
            ],
          },
          {
            id: "tidy_house",
            name: { en: "Too messy", pt: "Bagunçado demais" },
            words: [w("messy", "bagunçado"), w("tidy", "arrumado"), w("dirty", "sujo"), w("dust", "poeira"), w("soap", "sabão")],
            gaps: [
              gap("The room is ___ messy.", "O quarto está bagunçado demais.", "too", ["enough", "to"]),
              gap("There isn't ___ time.", "Não tem tempo suficiente.", "enough", ["too", "very"]),
              gap("It's too heavy ___ me.", "É pesado demais para mim.", "for", ["to", "of"]),
            ],
            builds: [
              build("The kitchen is too dirty.", "A cozinha está suja demais.", ["enough"]),
              build("We don't have enough soap.", "Nós não temos sabão suficiente.", ["too"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 23: Job interviews", pt: "Unidade 23: Entrevistas de emprego" },
        lessons: [
          {
            id: "interview_words",
            name: { en: "The interview", pt: "A entrevista" },
            words: [
              w("interview", "entrevista"),
              w("resume", "currículo"),
              w("salary", "salário"),
              w("experience", "experiência"),
              w("skills", "habilidades"),
              w("strength", "ponto forte"),
              w("weakness", "ponto fraco"),
            ],
            builds: [
              build("Tell me about yourself.", "Fale sobre você.", ["you"]),
              build("What is the salary?", "Qual é o salário?", ["are"]),
            ],
          },
          {
            id: "have_worked",
            name: { en: "For five years", pt: "Há cinco anos" },
            gaps: [
              gap("I have worked here ___ 2019.", "Eu trabalho aqui desde 2019.", "since", ["for", "from"]),
              gap("She has been a nurse ___ five years.", "Ela é enfermeira há cinco anos.", "for", ["since", "during"]),
              gap("How long ___ you lived here?", "Há quanto tempo você mora aqui?", "have", ["did", "are"]),
              gap("I've ___ in sales for two years.", "Eu trabalho com vendas há dois anos.", "worked", ["work", "working"]),
            ],
            builds: [
              build("I have worked as a teacher for ten years.", "Eu trabalho como professor há dez anos.", ["since"]),
              build("How long have you been here?", "Há quanto tempo você está aqui?", ["did"]),
            ],
          },
          {
            id: "good_at",
            name: { en: "I'm good at…", pt: "Eu sou bom em…" },
            words: [w("teamwork", "trabalho em equipe"), w("pressure", "pressão"), w("sales", "vendas"), w("solve", "resolver")],
            gaps: [
              gap("I'm good ___ solving problems.", "Eu sou bom em resolver problemas.", "at", ["in", "on"]),
              gap("She is interested ___ marketing.", "Ela se interessa por marketing.", "in", ["at", "on"]),
              gap("I'm used to ___ under pressure.", "Estou acostumado a trabalhar sob pressão.", "working", ["work", "worked"]),
            ],
            builds: [
              build("I am good at working in a team.", "Eu sou bom em trabalhar em equipe.", ["on"]),
              build("Why do you want this job?", "Por que você quer este emprego?", ["are"]),
            ],
          },
          {
            id: "interview_answers",
            name: { en: "Good answers", pt: "Boas respostas" },
            words: [
              w("reliable", "confiável"),
              w("organized", "organizado"),
              w("hardworking", "esforçado"),
              w("hire", "contratar"),
              w("company", "empresa"),
            ],
            gaps: [
              gap("I'm very ___ and organized.", "Eu sou muito confiável e organizado.", "reliable", ["rely", "reliability"]),
              gap("We will ___ you next week.", "Nós vamos entrar em contato semana que vem.", "contact", ["contacts", "contacting"]),
            ],
            builds: [
              build("I'm a fast learner.", "Eu aprendo rápido.", ["learn"]),
              build("I'd like to grow in this company.", "Eu gostaria de crescer nesta empresa.", ["will"]),
              build("Do you have any questions for us?", "Você tem alguma pergunta para nós?", ["some"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 24: Meetings and teamwork", pt: "Unidade 24: Reuniões e trabalho em equipe" },
        lessons: [
          {
            id: "team_meeting",
            name: { en: "In the meeting", pt: "Na reunião" },
            words: [w("point", "ponto"), w("decision", "decisão"), w("goal", "meta"), w("feedback", "retorno"), w("vote", "votar")],
            builds: [
              build("Let's move on to the next point.", "Vamos passar para o próximo ponto.", ["moves"]),
              build("We need to make a decision.", "Precisamos tomar uma decisão.", ["do"]),
            ],
          },
          {
            id: "interrupt_politely",
            name: { en: "Sorry to interrupt", pt: "Desculpe interromper" },
            words: [w("interrupt", "interromper"), w("repeat", "repetir"), w("add", "acrescentar"), w("slowly", "devagar")],
            gaps: [
              gap("Sorry, could you speak more ___?", "Desculpe, você poderia falar mais devagar?", "slowly", ["slow", "slowness"]),
              gap("Can I ___ something?", "Posso acrescentar algo?", "add", ["adds", "adding"]),
            ],
            builds: [
              build("Sorry to interrupt, but I have a question.", "Desculpe interromper, mas tenho uma pergunta.", ["interrupting"]),
              build("Could you repeat that, please?", "Você poderia repetir, por favor?", ["repeating"]),
            ],
          },
          {
            id: "reported_speech",
            name: { en: "She said, he told me", pt: "Ela disse, ele me contou" },
            words: [w("said", "disse"), w("told", "contou"), w("asked", "perguntou"), w("explained", "explicou")],
            gaps: [
              gap("She ___ me the news.", "Ela me contou a novidade.", "told", ["said"]),
              gap("He ___ that he was tired.", "Ele disse que estava cansado.", "said", ["told"]),
              gap("They ___ us to wait.", "Eles nos disseram para esperar.", "told", ["said"]),
            ],
            builds: [
              build("He told me he was late.", "Ele me disse que estava atrasado.", ["said"]),
              build("She said that the meeting was cancelled.", "Ela disse que a reunião foi cancelada.", ["told"]),
            ],
          },
          {
            id: "deadlines",
            name: { en: "On time", pt: "No prazo" },
            words: [
              w("on time", "no horário"),
              w("late", "atrasado"),
              w("behind schedule", "fora do prazo"),
              w("in charge", "responsável"),
              w("priority", "prioridade"),
            ],
            gaps: [
              gap("Who is ___ charge of the project?", "Quem é o responsável pelo projeto?", "in", ["on", "at"]),
              gap("We need to finish ___ time.", "Precisamos terminar no horário.", "on", ["at", "of"]),
            ],
            builds: [
              build("The project is behind schedule.", "O projeto está atrasado.", ["after"]),
              build("This is our top priority.", "Esta é a nossa maior prioridade.", ["more"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 25: Old friends", pt: "Unidade 25: Velhos amigos" },
        lessons: [
          {
            id: "catching_up",
            name: { en: "It's been ages!", pt: "Faz séculos!" },
            words: [
              w("catch up", "colocar o papo em dia"),
              w("miss", "sentir falta"),
              w("keep in touch", "manter contato"),
              w("reunion", "reencontro"),
              w("ages", "séculos"),
            ],
            builds: [
              build("It's been ages!", "Faz séculos!", ["is"]),
              build("Let's keep in touch.", "Vamos manter contato.", ["keeps"]),
              build("I really missed you.", "Eu senti muito a sua falta.", ["miss"]),
            ],
          },
          {
            id: "used_to",
            name: { en: "We used to…", pt: "Nós costumávamos…" },
            words: [w("neighbor", "vizinho"), w("childhood", "infância"), w("together", "juntos"), w("school friend", "amigo de escola")],
            gaps: [
              gap("We ___ to play together.", "Nós brincávamos juntos.", "used", ["use", "using"]),
              gap("I didn't ___ to like coffee.", "Eu não gostava de café.", "use", ["used", "using"]),
              gap("Did you use ___ live here?", "Você morava aqui?", "to", ["for", "of"]),
            ],
            builds: [
              build("We used to be neighbors.", "Nós éramos vizinhos.", ["use"]),
              build("She used to have long hair.", "Ela tinha cabelo comprido.", ["has"]),
            ],
          },
          {
            id: "whats_new",
            name: { en: "What's new?", pt: "Quais as novidades?" },
            words: [w("married", "casado"), w("moved", "mudou-se"), w("divorced", "divorciado"), w("engaged", "noivo")],
            gaps: [
              gap("How ___ you been?", "Como você tem passado?", "have", ["are", "did"]),
              gap("I got ___ last year.", "Eu me casei ano passado.", "married", ["marry", "marrying"]),
            ],
            builds: [
              build("What have you been up to?", "O que você tem feito?", ["did"]),
              build("I haven't seen you for years.", "Não te vejo há anos.", ["since"]),
              build("You haven't changed at all!", "Você não mudou nada!", ["nothing"]),
            ],
          },
          {
            id: "remember",
            name: { en: "Do you remember?", pt: "Você se lembra?" },
            words: [w("remember", "lembrar"), w("forget", "esquecer"), w("memory", "lembrança"), w("photo", "foto")],
            gaps: [
              gap("Do you remember ___ we met?", "Você se lembra de quando nos conhecemos?", "when", ["what", "who"]),
              gap("I'll never forget ___ day.", "Eu nunca vou esquecer aquele dia.", "that", ["those", "these"]),
              gap("Remember ___ call me!", "Lembre-se de me ligar!", "to", ["for", "of"]),
            ],
            builds: [
              build("Do you remember our teacher?", "Você se lembra da nossa professora?", ["remind"]),
              build("I remember the first day we met.", "Eu me lembro do primeiro dia em que nos conhecemos.", ["remind"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 26: Health and wellness", pt: "Unidade 26: Saúde e bem-estar" },
        lessons: [
          {
            id: "healthy_habits",
            name: { en: "Healthy habits", pt: "Hábitos saudáveis" },
            words: [
              w("exercise", "exercício"),
              w("diet", "dieta"),
              w("stress", "estresse"),
              w("healthy", "saudável"),
              w("vegetables", "legumes"),
              w("gym", "academia"),
            ],
            builds: [
              build("I go to the gym three times a week.", "Eu vou à academia três vezes por semana.", ["for"]),
              build("Eating vegetables is good for you.", "Comer legumes faz bem para você.", ["Eat"]),
            ],
          },
          {
            id: "should_health",
            name: { en: "If I were you…", pt: "Se eu fosse você…" },
            words: [w("rest", "descansar"), w("stretch", "alongar-se"), w("relax", "relaxar"), w("breathe", "respirar")],
            gaps: [
              gap("You ___ drink more water.", "Você deveria beber mais água.", "should", ["shoulds", "should to"]),
              gap("You shouldn't ___ so much sugar.", "Você não deveria comer tanto açúcar.", "eat", ["eats", "eating"]),
              gap("If I were you, I ___ see a doctor.", "Se eu fosse você, eu iria ao médico.", "would", ["will", "am"]),
            ],
            builds: [
              build("You should get more sleep.", "Você deveria dormir mais.", ["to"]),
              build("If I were you, I would rest.", "Se eu fosse você, eu descansaria.", ["was"]),
            ],
          },
          {
            id: "aches",
            name: { en: "My back hurts", pt: "Minhas costas doem" },
            words: [w("back", "costas"), w("knee", "joelho"), w("shoulder", "ombro"), w("stomach", "estômago"), w("sore", "dolorido"), w("pain", "dor")],
            gaps: [
              gap("My back ___.", "Minhas costas doem.", "hurts", ["hurt", "hurting"]),
              gap("I have a ___ throat.", "Estou com dor de garganta.", "sore", ["pain", "hurt"]),
            ],
            builds: [
              build("My knee hurts when I run.", "Meu joelho dói quando eu corro.", ["hurt"]),
              build("I feel much better now.", "Eu me sinto muito melhor agora.", ["good"]),
            ],
          },
          {
            id: "wellbeing",
            name: { en: "Swimming helps me relax", pt: "Nadar me ajuda a relaxar" },
            words: [w("meditate", "meditar"), w("enjoy", "curtir"), w("balance", "equilíbrio"), w("mind", "mente")],
            gaps: [
              gap("___ helps me relax.", "Nadar me ajuda a relaxar.", "Swimming", ["Swim", "Swims"]),
              gap("I enjoy ___ in the park.", "Eu gosto de caminhar no parque.", "walking", ["walk", "to walk"]),
              gap("I stopped ___ coffee at night.", "Eu parei de beber café à noite.", "drinking", ["drinks", "drank"]),
            ],
            builds: [
              build("Meditating helps me sleep.", "Meditar me ajuda a dormir.", ["Meditate"]),
              build("I enjoy cooking healthy food.", "Eu gosto de cozinhar comida saudável.", ["cook"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 27: Social media and new ideas", pt: "Unidade 27: Redes sociais e novas ideias" },
        lessons: [
          {
            id: "social_words",
            name: { en: "Social media", pt: "Redes sociais" },
            words: [
              w("post", "publicação"),
              w("follower", "seguidor"),
              w("like", "curtida"),
              w("share", "compartilhar"),
              w("comment", "comentário"),
              w("profile", "perfil"),
              w("trend", "tendência"),
            ],
            builds: [
              build("She shared a photo of her trip.", "Ela compartilhou uma foto da viagem dela.", ["share"]),
              build("I don't have many followers.", "Eu não tenho muitos seguidores.", ["much"]),
            ],
          },
          {
            id: "new_tech",
            name: { en: "New inventions", pt: "Novas invenções" },
            words: [
              w("invention", "invenção"),
              w("device", "aparelho"),
              w("robot", "robô"),
              w("artificial intelligence", "inteligência artificial"),
              w("screen time", "tempo de tela"),
            ],
            builds: [
              build("Robots can do many jobs.", "Robôs podem fazer muitos trabalhos.", ["much"]),
              build("This device was invented in Japan.", "Este aparelho foi inventado no Japão.", ["invent"]),
            ],
          },
          {
            id: "passive_tech",
            name: { en: "Photos are shared", pt: "Fotos são compartilhadas" },
            words: [w("millions", "milhões"), w("seconds", "segundos"), w("invent", "inventar"), w("create", "criar")],
            gaps: [
              gap("Millions of photos ___ shared every day.", "Milhões de fotos são compartilhadas todo dia.", "are", ["is", "be"]),
              gap("The app is ___ by young people.", "O aplicativo é usado por jovens.", "used", ["use", "using"]),
              gap("This phone was ___ in China.", "Este celular foi feito na China.", "made", ["make", "did"]),
            ],
            builds: [
              build("Messages are sent in seconds.", "Mensagens são enviadas em segundos.", ["send"]),
              build("The video was watched by millions.", "O vídeo foi assistido por milhões.", ["watch"]),
            ],
          },
          {
            id: "opinions_tech",
            name: { en: "Pros and cons", pt: "Prós e contras" },
            words: [
              w("advantage", "vantagem"),
              w("disadvantage", "desvantagem"),
              w("on the other hand", "por outro lado"),
              w("waste of time", "perda de tempo"),
            ],
            gaps: [gap("There are pros and ___.", "Existem prós e contras.", "cons", ["contras", "against"])],
            builds: [
              build("I think social media is a waste of time.", "Acho que as redes sociais são uma perda de tempo.", ["are"]),
              build("On the other hand, it helps us stay connected.", "Por outro lado, isso nos ajuda a ficar conectados.", ["help"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 28: Love and relationships", pt: "Unidade 28: Amor e relacionamentos" },
        lessons: [
          {
            id: "relationship_words",
            name: { en: "Falling in love", pt: "Apaixonando-se" },
            words: [
              w("boyfriend", "namorado"),
              w("girlfriend", "namorada"),
              w("date", "encontro"),
              w("couple", "casal"),
              w("wedding", "casamento"),
              w("fall in love", "apaixonar-se"),
            ],
            builds: [
              build("They went on a date last Friday.", "Eles saíram juntos na sexta passada.", ["go"]),
              build("We fell in love in college.", "Nós nos apaixonamos na faculdade.", ["fall"]),
            ],
          },
          {
            id: "get_verbs",
            name: { en: "Get married, get along", pt: "Casar-se, dar-se bem" },
            words: [w("get married", "casar-se"), w("get along", "dar-se bem"), w("break up", "terminar"), w("get engaged", "ficar noivo")],
            gaps: [
              gap("They got ___ last year.", "Eles se casaram ano passado.", "married", ["marry", "marriage"]),
              gap("We get ___ very well.", "Nós nos damos muito bem.", "along", ["on", "with"]),
              gap("She broke ___ with him.", "Ela terminou com ele.", "up", ["off", "out"]),
            ],
            builds: [
              build("My sister got engaged.", "Minha irmã ficou noiva.", ["get"]),
              build("We get along really well.", "Nós nos damos muito bem.", ["gets"]),
            ],
          },
          {
            id: "each_other",
            name: { en: "Each other", pt: "Um ao outro" },
            words: [w("text", "mandar mensagem"), w("propose", "pedir em casamento"), w("anniversary", "aniversário de casamento"), w("honeymoon", "lua de mel")],
            gaps: [
              gap("They love each ___.", "Eles se amam.", "other", ["another", "others"]),
              gap("We met ___ a party.", "Nós nos conhecemos em uma festa.", "at", ["in", "on"]),
              gap("He asked her ___ on a date.", "Ele a convidou para sair.", "out", ["up", "in"]),
            ],
            builds: [
              build("They text each other every day.", "Eles trocam mensagens todo dia.", ["another"]),
              build("He asked her to marry him.", "Ele pediu ela em casamento.", ["married"]),
            ],
          },
          {
            id: "second_conditional",
            name: { en: "If I were rich…", pt: "Se eu fosse rico…" },
            words: [w("lottery", "loteria"), w("rich", "rico"), w("dream", "sonho"), w("wish", "desejar")],
            gaps: [
              gap("If I ___ rich, I would buy a house by the sea.", "Se eu fosse rico, compraria uma casa na praia.", "were", ["am", "will be"]),
              gap("If she called me, I ___ be happy.", "Se ela me ligasse, eu ficaria feliz.", "would", ["will", "am"]),
              gap("What would you do if you ___ the lottery?", "O que você faria se ganhasse na loteria?", "won", ["win", "will win"]),
            ],
            builds: [
              build("If I had more time, I would travel more.", "Se eu tivesse mais tempo, eu viajaria mais.", ["will"]),
              build("What would you do?", "O que você faria?", ["will"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 29: Sleeping habits", pt: "Unidade 29: Hábitos de sono" },
        lessons: [
          {
            id: "sleep_words",
            name: { en: "Time for bed", pt: "Hora de dormir" },
            words: [
              w("nap", "cochilo"),
              w("insomnia", "insônia"),
              w("alarm clock", "despertador"),
              w("snore", "roncar"),
              w("bedtime", "hora de dormir"),
              w("pillow", "travesseiro"),
            ],
            builds: [
              build("I take a nap after lunch.", "Eu tiro um cochilo depois do almoço.", ["make"]),
              build("My alarm clock didn't ring.", "Meu despertador não tocou.", ["rang"]),
            ],
          },
          {
            id: "fall_asleep",
            name: { en: "I can't fall asleep", pt: "Não consigo pegar no sono" },
            words: [w("asleep", "dormindo"), w("awake", "acordado"), w("sofa", "sofá"), w("late", "tarde")],
            gaps: [
              gap("I can't fall ___.", "Não consigo pegar no sono.", "asleep", ["sleep", "sleeping"]),
              gap("I usually wake ___ at seven.", "Eu geralmente acordo às sete.", "up", ["on", "off"]),
              gap("Go ___ bed!", "Vá para a cama!", "to", ["in", "at"]),
              gap("I stayed ___ late.", "Fiquei acordado até tarde.", "up", ["on", "in"]),
            ],
            builds: [
              build("I fell asleep on the sofa.", "Eu peguei no sono no sofá.", ["fall"]),
              build("I stayed up late last night.", "Fiquei acordado até tarde ontem à noite.", ["stay"]),
            ],
          },
          {
            id: "how_often",
            name: { en: "How often?", pt: "Com que frequência?" },
            words: [
              w("often", "frequentemente"),
              w("rarely", "raramente"),
              w("sometimes", "às vezes"),
              w("usually", "geralmente"),
              w("nightmare", "pesadelo"),
            ],
            gaps: [
              gap("How ___ do you sleep well?", "Com que frequência você dorme bem?", "often", ["many", "much"]),
              gap("I sleep well once ___ week.", "Eu durmo bem uma vez por semana.", "a", ["an", "the"]),
            ],
            builds: [
              build("How often do you take naps?", "Com que frequência você tira cochilos?", ["much"]),
              build("I rarely have nightmares.", "Eu raramente tenho pesadelos.", ["rare"]),
            ],
          },
          {
            id: "sleep_tips",
            name: { en: "Sleeping better", pt: "Dormindo melhor" },
            words: [w("avoid", "evitar"), w("dark", "escuro"), w("routine", "rotina"), w("caffeine", "cafeína")],
            gaps: [
              gap("Avoid ___ coffee at night.", "Evite beber café à noite.", "drinking", ["drink", "to drink"]),
              gap("Keep your room dark and ___.", "Deixe seu quarto escuro e silencioso.", "quiet", ["quietly", "quite"]),
            ],
            builds: [
              build("Avoid using your phone before bed.", "Evite usar o celular antes de dormir.", ["use"]),
              build("Try to go to bed at the same time.", "Tente ir para a cama no mesmo horário.", ["trying"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 30: The arts", pt: "Unidade 30: As artes" },
        lessons: [
          {
            id: "art_words",
            name: { en: "At the gallery", pt: "Na galeria" },
            words: [
              w("painting", "pintura"),
              w("sculpture", "escultura"),
              w("artist", "artista"),
              w("gallery", "galeria"),
              w("exhibition", "exposição"),
              w("portrait", "retrato"),
            ],
            builds: [
              build("We went to an art exhibition.", "Nós fomos a uma exposição de arte.", ["a"]),
              build("This painting is famous.", "Esta pintura é famosa.", ["fame"]),
            ],
          },
          {
            id: "relative_clauses",
            name: { en: "Who, which, where", pt: "Que, onde" },
            words: [w("who", "que (pessoa)"), w("which", "que (coisa)"), w("whose", "cujo"), w("where", "onde")],
            gaps: [
              gap("She is the artist ___ painted this.", "Ela é a artista que pintou isto.", "who", ["which", "where"]),
              gap("This is the museum ___ I saw it.", "Este é o museu onde eu vi isso.", "where", ["who", "which"]),
              gap("The book ___ I read was great.", "O livro que eu li era ótimo.", "that", ["who", "where"]),
            ],
            builds: [
              build("This is the painting that I love.", "Esta é a pintura que eu amo.", ["who"]),
              build("He is the man who made this sculpture.", "Ele é o homem que fez esta escultura.", ["which"]),
            ],
          },
          {
            id: "describing_art",
            name: { en: "It looks like…", pt: "Parece…" },
            words: [w("bright", "vivo"), w("modern", "moderno"), w("abstract", "abstrato"), w("strange", "estranho")],
            gaps: [
              gap("It looks ___ a dream.", "Parece um sonho.", "like", ["as", "similar"]),
              gap("The colors are very ___.", "As cores são muito vivas.", "bright", ["brightly", "brightness"]),
            ],
            builds: [
              build("It looks like a photo.", "Parece uma foto.", ["as"]),
              build("I don't understand modern art.", "Eu não entendo arte moderna.", ["understood"]),
            ],
          },
          {
            id: "theater",
            name: { en: "At the theater", pt: "No teatro" },
            words: [w("play", "peça"), w("stage", "palco"), w("actor", "ator"), w("audience", "plateia"), w("concert", "show")],
            gaps: [gap("The show starts ___ eight.", "O show começa às oito.", "at", ["in", "on"])],
            builds: [
              build("The audience loved the play.", "A plateia amou a peça.", ["love"]),
              build("We got tickets for the concert.", "Nós conseguimos ingressos para o show.", ["get"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 31: Movies", pt: "Unidade 31: Cinema" },
        lessons: [
          {
            id: "movie_words",
            name: { en: "Making a movie", pt: "Fazendo um filme" },
            words: [w("director", "diretor"), w("plot", "enredo"), w("ending", "final"), w("scene", "cena"), w("cast", "elenco"), w("review", "crítica")],
            builds: [
              build("The ending was a surprise.", "O final foi uma surpresa.", ["surprised"]),
              build("Who is the director?", "Quem é o diretor?", ["are"]),
            ],
          },
          {
            id: "movie_genres",
            name: { en: "Kinds of movies", pt: "Tipos de filme" },
            words: [
              w("comedy", "comédia"),
              w("horror movie", "filme de terror"),
              w("action movie", "filme de ação"),
              w("cartoon", "desenho animado"),
              w("documentary", "documentário"),
              w("thriller", "suspense"),
            ],
            gaps: [gap("I'm not a ___ of horror movies.", "Eu não sou fã de filmes de terror.", "fan", ["fans", "friend"])],
            builds: [
              build("My favorite movies are comedies.", "Meus filmes favoritos são comédias.", ["is"]),
              build("I can't stand horror movies.", "Eu não suporto filmes de terror.", ["stood"]),
            ],
          },
          {
            id: "so_such",
            name: { en: "So good! Such a good movie!", pt: "Tão bom! Que filme bom!" },
            words: [w("boring", "chato"), w("exciting", "emocionante"), w("scary", "assustador"), w("moving", "comovente")],
            gaps: [
              gap("It was ___ a good movie!", "Foi um filme tão bom!", "such", ["so"]),
              gap("The movie was ___ long.", "O filme foi tão longo.", "so", ["such"]),
              gap("It was so funny ___ I cried.", "Foi tão engraçado que eu chorei.", "that", ["than", "then"]),
            ],
            builds: [
              build("The actors were so good.", "Os atores eram tão bons.", ["such"]),
              build("It was such a boring movie.", "Foi um filme tão chato.", ["so"]),
            ],
          },
          {
            id: "recommend",
            name: { en: "You have to see it!", pt: "Você tem que ver!" },
            words: [w("recommend", "recomendar"), w("worth it", "vale a pena"), w("rating", "nota"), w("series", "série")],
            gaps: [
              gap("It's not worth ___.", "Não vale a pena ver.", "seeing", ["see", "to see"]),
              gap("I'd ___ it.", "Eu recomendaria.", "recommend", ["recommends", "recommending"]),
            ],
            builds: [
              build("You have to see this movie.", "Você tem que ver esse filme.", ["has"]),
              build("I'd recommend it to everyone.", "Eu recomendaria para todo mundo.", ["for"]),
              build("It's worth watching.", "Vale a pena assistir.", ["watch"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 32: Politics", pt: "Unidade 32: Política" },
        lessons: [
          {
            id: "politics_words",
            name: { en: "Elections", pt: "Eleições" },
            words: [
              w("government", "governo"),
              w("election", "eleição"),
              w("president", "presidente"),
              w("law", "lei"),
              w("citizen", "cidadão"),
              w("mayor", "prefeito"),
            ],
            builds: [
              build("The election is in October.", "A eleição é em outubro.", ["on"]),
              build("Every citizen has the right to vote.", "Todo cidadão tem o direito de votar.", ["have"]),
            ],
          },
          {
            id: "opinions_politics",
            name: { en: "I see it differently", pt: "Eu vejo de outra forma" },
            words: [w("in favor of", "a favor de"), w("against", "contra"), w("argument", "argumento"), w("point of view", "ponto de vista")],
            gaps: [
              gap("I'm ___ favor of the new law.", "Eu sou a favor da nova lei.", "in", ["on", "at"]),
              gap("I'm against ___ idea.", "Eu sou contra essa ideia.", "this", ["these", "those"]),
            ],
            builds: [
              build("I agree with you up to a point.", "Eu concordo com você até certo ponto.", ["agrees"]),
              build("That's a good point, but I see it differently.", "Bom argumento, mas eu vejo de outra forma.", ["different"]),
            ],
          },
          {
            id: "news_politics",
            name: { en: "It will be decided", pt: "Será decidido" },
            words: [w("tax", "imposto"), w("result", "resultado"), w("announce", "anunciar"), w("campaign", "campanha")],
            gaps: [
              gap("A new law will be ___.", "Uma nova lei será aprovada.", "passed", ["pass", "passing"]),
              gap("Taxes should ___ lowered.", "Os impostos deveriam ser reduzidos.", "be", ["are", "been"]),
              gap("The results ___ be announced tomorrow.", "Os resultados serão anunciados amanhã.", "will", ["are", "is"]),
            ],
            builds: [
              build("The new president was elected last year.", "O novo presidente foi eleito ano passado.", ["elect"]),
              build("The decision will be made next week.", "A decisão será tomada semana que vem.", ["make"]),
            ],
          },
          {
            id: "community",
            name: { en: "Our community", pt: "Nossa comunidade" },
            words: [
              w("volunteer", "voluntário"),
              w("community", "comunidade"),
              w("protest", "protesto"),
              w("rights", "direitos"),
              w("neighborhood", "bairro"),
            ],
            gaps: [gap("They are protesting ___ the new law.", "Eles estão protestando contra a nova lei.", "against", ["in", "at"])],
            builds: [
              build("Many people volunteer in their community.", "Muitas pessoas fazem trabalho voluntário na comunidade.", ["volunteers"]),
              build("We should take care of our neighborhood.", "Nós deveríamos cuidar do nosso bairro.", ["to"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 33: Fears", pt: "Unidade 33: Medos" },
        lessons: [
          {
            id: "fear_words",
            name: { en: "I'm afraid of…", pt: "Eu tenho medo de…" },
            words: [w("afraid", "com medo"), w("spider", "aranha"), w("height", "altura"), w("the dark", "o escuro"), w("snake", "cobra"), w("panic", "pânico")],
            builds: [
              build("I'm afraid of spiders.", "Eu tenho medo de aranhas.", ["from"]),
              build("She is scared of the dark.", "Ela tem medo do escuro.", ["from"]),
            ],
          },
          {
            id: "phobias",
            name: { en: "Frightened or frightening?", pt: "Assustado ou assustador?" },
            words: [w("noise", "barulho"), w("flying", "voar"), w("frightened", "assustado"), w("terrifying", "aterrorizante")],
            gaps: [
              gap("The movie was ___.", "O filme foi assustador.", "frightening", ["frightened"]),
              gap("I was ___ by the noise.", "Eu fiquei assustado com o barulho.", "frightened", ["frightening"]),
              gap("Heights are ___.", "Altura é aterrorizante.", "terrifying", ["terrified"]),
              gap("I'm ___ of flying.", "Eu morro de medo de voar.", "terrified", ["terrifying"]),
            ],
            builds: [
              build("I was so frightened.", "Eu fiquei tão assustado.", ["frightening"]),
              build("That noise was terrifying.", "Aquele barulho foi aterrorizante.", ["terrified"]),
            ],
          },
          {
            id: "face_fears",
            name: { en: "Facing your fears", pt: "Enfrentando seus medos" },
            words: [w("face", "enfrentar"), w("overcome", "superar"), w("brave", "corajoso"), w("mistake", "erro")],
            gaps: [
              gap("I'm afraid ___ dogs.", "Eu tenho medo de cachorros.", "of", ["from", "to"]),
              gap("She overcame ___ fear of water.", "Ela superou o medo de água.", "her", ["she", "hers"]),
            ],
            builds: [
              build("I'm trying to face my fears.", "Estou tentando enfrentar meus medos.", ["try"]),
              build("Don't be afraid to make mistakes.", "Não tenha medo de errar.", ["of"]),
            ],
          },
          {
            id: "what_if",
            name: { en: "What if…?", pt: "E se…?" },
            words: [w("fail", "falhar"), w("future", "futuro"), w("worry", "preocupar-se"), w("calm down", "acalmar-se")],
            gaps: [
              gap("What ___ I fail?", "E se eu falhar?", "if", ["when", "so"]),
              gap("I'm worried ___ the exam.", "Estou preocupado com a prova.", "about", ["of", "for"]),
              gap("Don't worry ___ it.", "Não se preocupe com isso.", "about", ["of", "for"]),
            ],
            builds: [
              build("What if nobody comes?", "E se ninguém vier?", ["come"]),
              build("I'm worried about my future.", "Estou preocupado com o meu futuro.", ["of"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 34: The whole family", pt: "Unidade 34: A família toda" },
        lessons: [
          {
            id: "relatives",
            name: { en: "Relatives", pt: "Parentes" },
            words: [
              w("aunt", "tia"),
              w("uncle", "tio"),
              w("cousin", "primo"),
              w("grandparents", "avós"),
              w("niece", "sobrinha"),
              w("nephew", "sobrinho"),
              w("in-laws", "sogros"),
            ],
            builds: [
              build("My cousin lives in Portugal.", "Meu primo mora em Portugal.", ["live"]),
              build("We visit our grandparents every Sunday.", "Nós visitamos nossos avós todo domingo.", ["visits"]),
            ],
          },
          {
            id: "possessive_s",
            name: { en: "My aunt's house", pt: "A casa da minha tia" },
            words: [w("wife", "esposa"), w("husband", "marido"), w("recipe", "receita"), w("grandmother", "avó")],
            gaps: [
              gap("This is my ___ house.", "Esta é a casa da minha tia.", "aunt's", ["aunts", "aunt"]),
              gap("My ___ names are Ana and Leo.", "Os nomes dos meus pais são Ana e Leo.", "parents'", ["parent's", "parents"]),
              gap("It's ___ car.", "É o carro do Paulo.", "Paulo's", ["Paulos", "Paulo"]),
            ],
            builds: [
              build("My brother's wife is a doctor.", "A esposa do meu irmão é médica.", ["brothers"]),
              build("That's my grandmother's recipe.", "Essa é a receita da minha avó.", ["grandmothers"]),
            ],
          },
          {
            id: "family_events",
            name: { en: "Family get-togethers", pt: "Encontros de família" },
            words: [w("relative", "parente"), w("holiday", "feriado"), w("get-together", "encontro"), w("toast", "brinde")],
            gaps: [gap("We have lunch together ___ Sundays.", "Nós almoçamos juntos aos domingos.", "on", ["in", "at"])],
            builds: [
              build("The whole family got together for Christmas.", "A família toda se reuniu no Natal.", ["get"]),
              build("Let's make a toast to Grandma!", "Vamos fazer um brinde à vovó!", ["do"]),
            ],
          },
          {
            id: "look_like",
            name: { en: "You look like your dad", pt: "Você parece com o seu pai" },
            words: [w("look like", "parecer com"), w("take after", "puxar a"), w("similar", "parecido"), w("different", "diferente")],
            gaps: [
              gap("You look ___ your father.", "Você parece com o seu pai.", "like", ["as", "same"]),
              gap("She takes ___ her mother.", "Ela puxou à mãe.", "after", ["of", "to"]),
              gap("Who do you look ___?", "Com quem você parece?", "like", ["as", "same"]),
            ],
            builds: [
              build("I look like my mother.", "Eu pareço com a minha mãe.", ["as"]),
              build("He takes after his grandfather.", "Ele puxou ao avô dele.", ["took"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 7: The wider world", pt: "Seção 7: O mundo lá fora" },
    level: "B1+",
    units: [
      {
        name: { en: "Unit 35: Taking care of the car", pt: "Unidade 35: Cuidando do carro" },
        lessons: [
          {
            id: "car_words",
            name: { en: "Parts of a car", pt: "Partes do carro" },
            words: [
              w("tire", "pneu"),
              w("engine", "motor"),
              w("brakes", "freios"),
              w("oil", "óleo"),
              w("gas", "gasolina"),
              w("windshield", "para-brisa"),
              w("seat belt", "cinto de segurança"),
            ],
            builds: [
              either("We need to fill up the tank.", "We need to fill the tank up.", "Precisamos encher o tanque."),
              build("Fasten your seat belt.", "Coloque o cinto de segurança.", ["fastens"]),
            ],
          },
          {
            id: "car_problems",
            name: { en: "Something is wrong with the car", pt: "O carro está com problema" },
            words: [w("flat tire", "pneu furado"), w("leak", "vazamento"), w("battery", "bateria"), w("warning light", "luz de alerta")],
            gaps: [
              gap("The engine has ___ making a strange noise.", "O motor anda fazendo um barulho estranho.", "been", ["be", "being"]),
              gap("How long have you been ___?", "Há quanto tempo você está esperando?", "waiting", ["wait", "waited"]),
              gap("I have a ___ tire.", "Estou com um pneu furado.", "flat", ["flatten", "flats"]),
            ],
            builds: [
              build("The car has been making a noise.", "O carro anda fazendo um barulho.", ["is"]),
              build("The battery is dead.", "A bateria arriou.", ["died"]),
            ],
          },
          {
            id: "mechanic",
            name: { en: "At the mechanic", pt: "No mecânico" },
            words: [w("mechanic", "mecânico"), w("garage", "oficina"), w("repair", "consertar"), w("check", "verificar")],
            gaps: [
              gap("I had my car ___.", "Eu mandei consertar o meu carro.", "fixed", ["fix", "fixing"]),
              gap("We're having the tires ___.", "Estamos mandando trocar os pneus.", "changed", ["change", "changing"]),
              gap("Where do you ___ your car washed?", "Onde você manda lavar o seu carro?", "get", ["got", "gets"]),
            ],
            builds: [
              build("I need to get my car checked.", "Preciso levar meu carro para revisão.", ["check"]),
              build("She had her brakes repaired.", "Ela mandou consertar os freios.", ["repair"]),
            ],
          },
          {
            id: "driving_rules",
            name: { en: "You must stop", pt: "Você deve parar" },
            words: [w("license", "carteira de motorista"), w("speed limit", "limite de velocidade"), w("fine", "multa"), w("park", "estacionar")],
            gaps: [
              gap("You ___ stop at a red light.", "Você deve parar no sinal vermelho.", "must", ["musts", "must to"]),
              gap("You ___ use your phone while driving.", "Você não deve usar o celular dirigindo.", "mustn't", ["don't must", "not must"]),
              gap("Drivers must ___ a license.", "Motoristas devem ter carteira.", "have", ["has", "having"]),
            ],
            builds: [
              build("You must wear a seat belt.", "Você deve usar o cinto de segurança.", ["to"]),
              build("You mustn't drive too fast.", "Você não deve dirigir rápido demais.", ["fastly"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 36: Traffic", pt: "Unidade 36: Trânsito" },
        lessons: [
          {
            id: "traffic_words",
            name: { en: "On the road", pt: "Na rua" },
            words: [
              w("traffic jam", "engarrafamento"),
              w("rush hour", "hora do rush"),
              w("traffic light", "semáforo"),
              w("crosswalk", "faixa de pedestres"),
              w("highway", "rodovia"),
              w("roundabout", "rotatória"),
            ],
            builds: [
              build("There's a lot of traffic today.", "Tem muito trânsito hoje.", ["many"]),
              build("I hate rush hour.", "Eu odeio a hora do rush.", ["hates"]),
            ],
          },
          {
            id: "stuck_in_traffic",
            name: { en: "Stuck in traffic", pt: "Preso no trânsito" },
            words: [w("stuck", "preso"), w("road", "estrada"), w("delay", "atraso"), w("detour", "desvio")],
            gaps: [
              gap("I was stuck ___ traffic for an hour.", "Fiquei preso no trânsito por uma hora.", "in", ["on", "at"]),
              gap("Sorry I'm late, the traffic was ___.", "Desculpe o atraso, o trânsito estava terrível.", "terrible", ["terribly", "terror"]),
              gap("The road was ___ because of an accident.", "A estrada estava fechada por causa de um acidente.", "closed", ["close", "closing"]),
            ],
            builds: [
              build("I got stuck in a traffic jam.", "Fiquei preso num engarrafamento.", ["get"]),
              build("It took me two hours to get home.", "Levei duas horas para chegar em casa.", ["take"]),
            ],
          },
          {
            id: "might_be_late",
            name: { en: "We might be late", pt: "Talvez a gente se atrase" },
            words: [w("might", "talvez"), w("perhaps", "quem sabe"), w("probably", "provavelmente"), w("certainly", "certamente")],
            gaps: [
              gap("We ___ be late.", "Talvez a gente se atrase.", "might", ["mights", "might to"]),
              gap("It may ___ tomorrow.", "Pode chover amanhã.", "rain", ["rains", "raining"]),
            ],
            builds: [
              build("I might take the subway.", "Talvez eu pegue o metrô.", ["to"]),
              build("The traffic may be bad today.", "O trânsito pode estar ruim hoje.", ["is"]),
            ],
          },
          {
            id: "allowed_to",
            name: { en: "Are we allowed to…?", pt: "A gente pode…?" },
            words: [w("allowed", "permitido"), w("forbidden", "proibido"), w("lane", "faixa"), w("cyclist", "ciclista")],
            gaps: [
              gap("You aren't ___ to park here.", "Você não pode estacionar aqui.", "allowed", ["allow", "allowing"]),
              gap("Are we allowed ___ turn left?", "A gente pode virar à esquerda?", "to", ["for", "of"]),
            ],
            builds: [
              build("You're not allowed to park here.", "Você não pode estacionar aqui.", ["allow"]),
              build("Cyclists are allowed to use this lane.", "Ciclistas podem usar esta faixa.", ["allow"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 37: Career goals", pt: "Unidade 37: Metas de carreira" },
        lessons: [
          {
            id: "career_words",
            name: { en: "Getting ahead", pt: "Subindo na carreira" },
            words: [
              w("career", "carreira"),
              w("promotion", "promoção"),
              w("raise", "aumento"),
              w("ambition", "ambição"),
              w("position", "cargo"),
              w("achieve", "alcançar"),
            ],
            builds: [
              build("I want to get a promotion.", "Eu quero conseguir uma promoção.", ["promote"]),
              build("She is very ambitious.", "Ela é muito ambiciosa.", ["ambition"]),
            ],
          },
          {
            id: "career_hopes",
            name: { en: "I hope to…", pt: "Eu espero…" },
            words: [w("hope", "esperar"), w("own", "próprio"), w("business", "negócio"), w("one day", "um dia")],
            gaps: [
              gap("I hope ___ become a manager.", "Espero me tornar gerente.", "to", ["for", "of"]),
              gap("I'm planning ___ study abroad.", "Estou planejando estudar no exterior.", "to", ["for", "on"]),
              gap("I'd love to ___ my own business.", "Eu adoraria abrir o meu próprio negócio.", "start", ["starting", "starts"]),
            ],
            builds: [
              build("I hope to work abroad one day.", "Espero trabalhar no exterior um dia.", ["working"]),
              build("My goal is to open a restaurant.", "Minha meta é abrir um restaurante.", ["opening"]),
            ],
          },
          {
            id: "future_continuous",
            name: { en: "I'll be working", pt: "Vou estar trabalhando" },
            words: [w("this time", "a esta hora"), w("in ten years", "daqui a dez anos"), w("from home", "de casa"), w("by then", "até lá")],
            gaps: [
              gap("This time next year, I'll ___ working in London.", "Ano que vem a esta hora, vou estar trabalhando em Londres.", "be", ["being", "been"]),
              gap("Will you be ___ the car tomorrow?", "Você vai estar usando o carro amanhã?", "using", ["use", "used"]),
              gap("I'll be ___ dinner at eight.", "Vou estar jantando às oito.", "having", ["have", "had"]),
            ],
            builds: [
              build("I'll be working from home tomorrow.", "Amanhã vou estar trabalhando de casa.", ["work"]),
              build("What will you be doing in ten years?", "O que você vai estar fazendo daqui a dez anos?", ["do"]),
            ],
          },
          {
            id: "be_able_to",
            name: { en: "I'll be able to", pt: "Vou conseguir" },
            words: [w("able", "capaz"), w("manage", "conseguir"), w("languages", "idiomas"), w("fluent", "fluente")],
            gaps: [
              gap("I'd like to ___ able to speak three languages.", "Eu gostaria de saber falar três idiomas.", "be", ["being", "been"]),
              gap("I haven't been able ___ find a job.", "Eu não consegui achar um emprego.", "to", ["for", "of"]),
              gap("Will you be ___ to come?", "Você vai poder vir?", "able", ["can", "could"]),
            ],
            builds: [
              build("I will be able to help you next week.", "Vou poder te ajudar semana que vem.", ["can"]),
              build("She was able to finish on time.", "Ela conseguiu terminar no prazo.", ["could"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 38: Tourism", pt: "Unidade 38: Turismo" },
        lessons: [
          {
            id: "tourism_words",
            name: { en: "Seeing the sights", pt: "Conhecendo os pontos turísticos" },
            words: [
              w("tourist", "turista"),
              w("attraction", "atração"),
              w("tour", "passeio"),
              w("landmark", "ponto turístico"),
              w("crowded", "lotado"),
              w("ruins", "ruínas"),
            ],
            builds: [
              build("The museum was very crowded.", "O museu estava muito lotado.", ["crowd"]),
              build("We took a guided tour.", "Nós fizemos um passeio guiado.", ["guide"]),
            ],
          },
          {
            id: "place_names",
            name: { en: "The Amazon, Peru", pt: "A Amazônia, o Peru" },
            words: [w("ocean", "oceano"), w("mountains", "montanhas"), w("island", "ilha"), w("desert", "deserto")],
            gaps: [
              gap("We visited ___ Amazon.", "Nós visitamos a Amazônia.", "the", ["a", "an"]),
              gap("I've never been to ___ United States.", "Eu nunca fui aos Estados Unidos.", "the", ["a", "an"]),
              gap("___ Atlantic Ocean is huge.", "O Oceano Atlântico é enorme.", "The", ["A", "An"]),
            ],
            builds: [
              build("We went to the Amazon last year.", "Nós fomos à Amazônia ano passado.", ["a"]),
              build("Have you ever been to Peru?", "Você já foi ao Peru?", ["the"]),
            ],
          },
          {
            id: "make_sure",
            name: { en: "Make sure you…", pt: "Não deixe de…" },
            words: [w("sunscreen", "protetor solar"), w("sunset", "pôr do sol"), w("miss", "perder"), w("worth", "vale")],
            gaps: [
              gap("Make ___ you bring sunscreen.", "Não esqueça de levar protetor solar.", "sure", ["certain", "safe"]),
              gap("Don't ___ to take photos!", "Não esqueça de tirar fotos!", "forget", ["forgets", "forgetting"]),
              gap("It's worth ___ the old town.", "Vale a pena visitar o centro histórico.", "visiting", ["visit", "to visit"]),
            ],
            builds: [
              build("Make sure you try the local food.", "Não deixe de provar a comida local.", ["certain"]),
              build("Don't miss the sunset.", "Não perca o pôr do sol.", ["lose"]),
            ],
          },
          {
            id: "reported_questions",
            name: { en: "She asked me where…", pt: "Ela me perguntou onde…" },
            gaps: [
              gap("She asked me where I ___ from.", "Ela me perguntou de onde eu era.", "was", ["were", "did"]),
              gap("He asked ___ I had a map.", "Ele perguntou se eu tinha um mapa.", "if", ["that", "what"]),
              gap("They asked me what my name ___.", "Eles me perguntaram qual era o meu nome.", "was", ["were", "did"]),
            ],
            builds: [
              build("She asked me where the station was.", "Ela me perguntou onde ficava a estação.", ["did"]),
              build("He asked if I liked the city.", "Ele perguntou se eu gostava da cidade.", ["do"]),
              build("The guide asked us what time it was.", "O guia nos perguntou que horas eram.", ["did"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 39: Fame", pt: "Unidade 39: Fama" },
        lessons: [
          {
            id: "fame_words",
            name: { en: "The red carpet", pt: "O tapete vermelho" },
            words: [
              w("celebrity", "celebridade"),
              w("famous", "famoso"),
              w("fame", "fama"),
              w("red carpet", "tapete vermelho"),
              w("autograph", "autógrafo"),
              w("award", "prêmio"),
            ],
            builds: [
              build("She won an award last night.", "Ela ganhou um prêmio ontem à noite.", ["win"]),
              build("Can I have your autograph?", "Posso ter o seu autógrafo?", ["you"]),
            ],
          },
          {
            id: "been_working",
            name: { en: "She has been working", pt: "Ela vem trabalhando" },
            words: [w("album", "disco"), w("dating", "namorando"), w("acting", "atuando"), w("since", "desde")],
            gaps: [
              gap("She has been ___ on a new album.", "Ela vem trabalhando num disco novo.", "working", ["work", "worked"]),
              gap("They ___ been dating for a year.", "Eles namoram há um ano.", "have", ["has", "are"]),
              gap("How long has he ___ acting?", "Há quanto tempo ele atua?", "been", ["be", "being"]),
            ],
            builds: [
              build("He has been singing since he was a child.", "Ele canta desde criança.", ["for"]),
              build("I've been waiting for hours!", "Estou esperando há horas!", ["since"]),
            ],
          },
          {
            id: "past_perfect",
            name: { en: "It had already started", pt: "Já tinha começado" },
            words: [w("by the time", "quando"), w("before", "antes"), w("after", "depois de"), w("already", "já")],
            gaps: [
              gap("By the time she was twenty, she ___ become famous.", "Aos vinte anos, ela já tinha ficado famosa.", "had", ["has", "have"]),
              gap("When we arrived, the show had already ___.", "Quando chegamos, o show já tinha começado.", "started", ["start", "starting"]),
              gap("He had never ___ a fan like that.", "Ele nunca tinha conhecido um fã assim.", "met", ["meet", "meeting"]),
            ],
            builds: [
              build("The concert had started when we got there.", "O show já tinha começado quando chegamos.", ["has"]),
              build("She had never seen so many people.", "Ela nunca tinha visto tanta gente.", ["saw"]),
            ],
          },
          {
            id: "celebrity_life",
            name: { en: "Life in the spotlight", pt: "A vida sob os holofotes" },
            words: [w("privacy", "privacidade"), w("lifestyle", "estilo de vida"), w("wealthy", "rico"), w("spotlight", "holofotes")],
            gaps: [
              gap("Famous people don't have much ___.", "Pessoas famosas não têm muita privacidade.", "privacy", ["private", "privately"]),
              gap("I wouldn't like to ___ famous.", "Eu não gostaria de ser famoso.", "be", ["being", "been"]),
            ],
            builds: [
              build("Being famous is not easy.", "Ser famoso não é fácil.", ["Be"]),
              build("I wouldn't like to be famous.", "Eu não gostaria de ser famoso.", ["will"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 40: Nature and the environment", pt: "Unidade 40: Natureza e meio ambiente" },
        lessons: [
          {
            id: "eco_words",
            name: { en: "Our planet", pt: "Nosso planeta" },
            words: [
              w("environment", "meio ambiente"),
              w("pollution", "poluição"),
              w("recycle", "reciclar"),
              w("climate change", "mudança climática"),
              w("forest", "floresta"),
              w("plastic", "plástico"),
              w("waste", "desperdício"),
            ],
            builds: [
              build("We should recycle more plastic.", "Nós deveríamos reciclar mais plástico.", ["to"]),
              build("Pollution is a big problem.", "A poluição é um grande problema.", ["are"]),
            ],
          },
          {
            id: "being_destroyed",
            name: { en: "It is being destroyed", pt: "Está sendo destruído" },
            words: [w("species", "espécie"), w("destroy", "destruir"), w("plant", "plantar"), w("protect", "proteger")],
            gaps: [
              gap("The forest is being ___.", "A floresta está sendo destruída.", "destroyed", ["destroy", "destroying"]),
              gap("Many animals ___ been lost.", "Muitos animais foram perdidos.", "have", ["has", "are"]),
              gap("New trees are ___ planted.", "Árvores novas estão sendo plantadas.", "being", ["been", "be"]),
            ],
            builds: [
              build("The river is being cleaned.", "O rio está sendo limpo.", ["cleaning"]),
              build("Many species have been lost.", "Muitas espécies foram perdidas.", ["lose"]),
            ],
          },
          {
            id: "quantifiers",
            name: { en: "Too much, too many", pt: "Demais" },
            words: [w("a few", "alguns"), w("a little", "um pouco"), w("too much", "demais (sem contar)"), w("too many", "demais (contando)")],
            gaps: [
              gap("There is too ___ plastic in the sea.", "Tem plástico demais no mar.", "much", ["many"]),
              gap("There are too ___ cars.", "Tem carros demais.", "many", ["much"]),
              gap("We have a ___ time left.", "Temos um pouco de tempo sobrando.", "little", ["few"]),
              gap("Only a ___ people came.", "Só algumas pessoas vieram.", "few", ["little"]),
            ],
            builds: [
              build("We use too much water.", "Nós usamos água demais.", ["many"]),
              build("There are only a few trees left.", "Restam só algumas árvores.", ["little"]),
            ],
          },
          {
            id: "unless",
            name: { en: "Unless we act…", pt: "A menos que a gente aja…" },
            words: [w("energy", "energia"), w("planet", "planeta"), w("save", "economizar"), w("act", "agir")],
            gaps: [
              gap("___ we act now, it will be too late.", "A menos que a gente aja agora, será tarde demais.", "Unless", ["If not", "Without"]),
              gap("If we save energy, we ___ help the planet.", "Se economizarmos energia, vamos ajudar o planeta.", "will", ["would", "are"]),
            ],
            builds: [
              build("If we don't act, the problem will get worse.", "Se não agirmos, o problema vai piorar.", ["would"]),
              either("Turn off the lights when you leave.", "Turn the lights off when you leave.", "Apague as luzes quando sair."),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 41: Sports", pt: "Unidade 41: Esportes" },
        lessons: [
          {
            id: "sports_words",
            name: { en: "The game", pt: "O jogo" },
            words: [
              w("player", "jogador"),
              w("coach", "técnico"),
              w("match", "partida"),
              w("score", "placar"),
              w("referee", "juiz"),
              w("goal", "gol"),
              w("championship", "campeonato"),
            ],
            builds: [
              build("Our team won the championship.", "Nosso time ganhou o campeonato.", ["win"]),
              build("The referee made a mistake.", "O juiz cometeu um erro.", ["did"]),
            ],
          },
          {
            id: "play_go_do",
            name: { en: "Play, go or do?", pt: "Play, go ou do?" },
            gaps: [
              gap("I ___ soccer on weekends.", "Eu jogo futebol nos fins de semana.", "play", ["go", "do"]),
              gap("We ___ swimming every morning.", "Nós nadamos toda manhã.", "go", ["play", "do"]),
              gap("She ___ yoga.", "Ela faz ioga.", "does", ["plays", "goes"]),
              gap("They ___ running in the park.", "Eles correm no parque.", "go", ["play", "do"]),
              gap("He ___ karate.", "Ele faz caratê.", "does", ["plays", "goes"]),
            ],
            builds: [
              build("I go cycling on Sundays.", "Eu ando de bicicleta aos domingos.", ["play"]),
              build("Do you play tennis?", "Você joga tênis?", ["go"]),
            ],
          },
          {
            id: "as_as",
            name: { en: "As fast as…", pt: "Tão rápido quanto…" },
            words: [w("strong", "forte"), w("weak", "fraco"), w("fit", "em forma"), w("champion", "campeão")],
            gaps: [
              gap("He runs as fast ___ a car.", "Ele corre tão rápido quanto um carro.", "as", ["than", "like"]),
              gap("I'm not as tall ___ my brother.", "Eu não sou tão alto quanto o meu irmão.", "as", ["than", "that"]),
              gap("She is ___ good as her coach.", "Ela é tão boa quanto a técnica dela.", "as", ["more", "than"]),
            ],
            builds: [
              build("He is as strong as a horse.", "Ele é forte como um cavalo.", ["than"]),
              build("This match isn't as exciting as the last one.", "Esta partida não é tão emocionante quanto a última.", ["than"]),
            ],
          },
          {
            id: "the_match",
            name: { en: "We were winning…", pt: "Nós estávamos ganhando…" },
            words: [w("draw", "empate"), w("half-time", "intervalo"), w("beat", "vencer"), w("lose", "perder")],
            gaps: [
              gap("We ___ winning until the last minute.", "Nós estávamos ganhando até o último minuto.", "were", ["was", "are"]),
              gap("They ___ the match 2 to 1.", "Eles ganharam a partida por 2 a 1.", "won", ["win", "winned"]),
              gap("The game ended in a ___.", "O jogo terminou empatado.", "draw", ["drawn", "drew"]),
            ],
            builds: [
              build("We were winning when it started to rain.", "Nós estávamos ganhando quando começou a chover.", ["won"]),
              build("They lost the final.", "Eles perderam a final.", ["losed"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 42: Crime and the news", pt: "Unidade 42: Crime e notícias" },
        lessons: [
          {
            id: "crime_words",
            name: { en: "Crime", pt: "Crime" },
            words: [
              w("thief", "ladrão"),
              w("witness", "testemunha"),
              w("victim", "vítima"),
              w("judge", "juiz"),
              w("prison", "prisão"),
              w("evidence", "provas"),
            ],
            builds: [
              build("The thief was caught.", "O ladrão foi pego.", ["catched"]),
              build("Did anyone see what happened?", "Alguém viu o que aconteceu?", ["saw"]),
            ],
          },
          {
            id: "criminals",
            name: { en: "Steal or rob?", pt: "Steal ou rob?" },
            words: [
              w("robber", "assaltante"),
              w("burglar", "arrombador"),
              w("pickpocket", "batedor de carteira"),
              w("robbery", "assalto"),
              w("burglary", "arrombamento"),
            ],
            gaps: [
              gap("My wallet was ___.", "Minha carteira foi roubada.", "stolen", ["robbed", "stole"]),
              gap("The bank was ___.", "O banco foi assaltado.", "robbed", ["stolen", "stole"]),
            ],
            builds: [
              build("Someone stole my bike.", "Alguém roubou minha bicicleta.", ["robbed"]),
              build("They robbed a bank.", "Eles assaltaram um banco.", ["stole"]),
            ],
          },
          {
            id: "arrested",
            name: { en: "A man has been arrested", pt: "Um homem foi preso" },
            words: [w("suspect", "suspeito"), w("arrest", "prender"), w("investigate", "investigar"), w("case", "caso")],
            gaps: [
              gap("A man has been ___.", "Um homem foi preso.", "arrested", ["arrest", "arresting"]),
              gap("Two people ___ been injured.", "Duas pessoas ficaram feridas.", "have", ["has", "are"]),
              gap("The suspect is ___ questioned.", "O suspeito está sendo interrogado.", "being", ["been", "be"]),
            ],
            builds: [
              build("The suspect has been arrested.", "O suspeito foi preso.", ["arrest"]),
              build("The police are investigating the case.", "A polícia está investigando o caso.", ["investigate"]),
            ],
          },
          {
            id: "according_to",
            name: { en: "According to the news", pt: "Segundo as notícias" },
            words: [w("headline", "manchete"), w("journalist", "jornalista"), w("report", "reportagem"), w("breaking news", "notícia urgente")],
            gaps: [
              gap("___ to the police, nobody was hurt.", "Segundo a polícia, ninguém se machucou.", "According", ["Accord", "Agreed"]),
              gap("The news ___ that the storm was strong.", "O jornal disse que a tempestade foi forte.", "said", ["told"]),
              gap("It is ___ that he escaped.", "Acredita-se que ele fugiu.", "believed", ["believe", "belief"]),
            ],
            builds: [
              build("According to witnesses, the car was red.", "Segundo testemunhas, o carro era vermelho.", ["Accord"]),
              build("It was reported on the news.", "Foi noticiado no jornal.", ["report"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 43: History", pt: "Unidade 43: História" },
        lessons: [
          {
            id: "history_words",
            name: { en: "Long ago", pt: "Há muito tempo" },
            words: [
              w("century", "século"),
              w("ancient", "antigo"),
              w("empire", "império"),
              w("king", "rei"),
              w("queen", "rainha"),
              w("war", "guerra"),
              w("independence", "independência"),
            ],
            builds: [
              build("Brazil became independent in 1822.", "O Brasil ficou independente em 1822.", ["become"]),
              build("The war lasted four years.", "A guerra durou quatro anos.", ["last"]),
            ],
          },
          {
            id: "had_already",
            name: { en: "It had already ended", pt: "Já tinha terminado" },
            words: [w("thousands", "milhares"), w("destroyed", "destruído"), w("ruler", "governante"), w("arrive", "chegar")],
            gaps: [
              gap("When the king arrived, the war had already ___.", "Quando o rei chegou, a guerra já tinha terminado.", "ended", ["end", "ending"]),
              gap("They ___ lived there for years before the war.", "Eles tinham morado lá por anos antes da guerra.", "had", ["has", "have"]),
            ],
            builds: [
              build("The city had already been destroyed.", "A cidade já tinha sido destruída.", ["has"]),
              build("Nobody had seen anything like it before.", "Ninguém tinha visto nada igual antes.", ["saw"]),
            ],
          },
          {
            id: "centuries",
            name: { en: "In 1888, on May 13th", pt: "Em 1888, em 13 de maio" },
            words: [w("decade", "década"), w("date", "data"), w("event", "acontecimento"), w("signed", "assinado")],
            gaps: [
              gap("It happened ___ 1888.", "Aconteceu em 1888.", "in", ["on", "at"]),
              gap("It was signed ___ May 13th.", "Foi assinado em 13 de maio.", "on", ["in", "at"]),
              gap("The museum opens ___ ten o'clock.", "O museu abre às dez horas.", "at", ["in", "on"]),
            ],
            builds: [
              build("Slavery was abolished in 1888.", "A escravidão foi abolida em 1888.", ["on"]),
              build("This church was built in the 18th century.", "Esta igreja foi construída no século 18.", ["at"]),
            ],
          },
          {
            id: "inventions",
            name: { en: "Great inventions", pt: "Grandes invenções" },
            words: [w("electricity", "eletricidade"), w("candle", "vela"), w("inventor", "inventor"), w("discover", "descobrir")],
            gaps: [
              gap("The telephone was ___ in 1876.", "O telefone foi inventado em 1876.", "invented", ["invent", "inventing"]),
              gap("Who ___ the airplane?", "Quem inventou o avião?", "invented", ["invents", "invention"]),
              gap("Before electricity, people ___ to use candles.", "Antes da eletricidade, as pessoas usavam velas.", "used", ["use", "using"]),
            ],
            builds: [
              build("The printing press changed the world.", "A imprensa mudou o mundo.", ["change"]),
              build("People used to travel by horse.", "As pessoas viajavam a cavalo.", ["use"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 44: Wishes", pt: "Unidade 44: Desejos" },
        lessons: [
          {
            id: "i_wish",
            name: { en: "I wish I had…", pt: "Eu queria ter…" },
            words: [w("wish", "queria"), w("summer", "verão"), w("bigger", "maior"), w("free time", "tempo livre")],
            gaps: [
              gap("I wish I ___ more time.", "Eu queria ter mais tempo.", "had", ["have", "has"]),
              gap("I wish I ___ taller.", "Eu queria ser mais alto.", "were", ["am", "will be"]),
              gap("She wishes she ___ in Rio.", "Ela queria morar no Rio.", "lived", ["lives", "live"]),
            ],
            builds: [
              build("I wish I had a bigger house.", "Eu queria ter uma casa maior.", ["have"]),
              build("I wish it were summer.", "Queria que fosse verão.", ["is"]),
            ],
          },
          {
            id: "wish_could",
            name: { en: "I wish I could…", pt: "Eu queria poder…" },
            words: [w("fluently", "fluentemente"), w("longer", "mais tempo"), w("guitar", "violão"), w("fly", "voar")],
            gaps: [
              gap("I wish I ___ fly.", "Eu queria poder voar.", "could", ["can", "can to"]),
              gap("I wish I could ___ the guitar.", "Eu queria saber tocar violão.", "play", ["plays", "playing"]),
              gap("He wishes he ___ speak French.", "Ele queria saber falar francês.", "could", ["can", "cans"]),
            ],
            builds: [
              build("I wish I could speak English fluently.", "Eu queria saber falar inglês fluentemente.", ["can"]),
              build("I wish you could stay longer.", "Queria que você pudesse ficar mais tempo.", ["can"]),
            ],
          },
          {
            id: "hope_or_wish",
            name: { en: "Hope or wish?", pt: "Hope ou wish?" },
            words: [w("soon", "logo"), w("luck", "sorte"), w("the best", "tudo de bom"), w("dream come true", "sonho realizado")],
            gaps: [
              gap("I ___ you have a great trip!", "Espero que você faça uma ótima viagem!", "hope", ["wish"]),
              gap("I ___ I were on vacation.", "Eu queria estar de férias.", "wish", ["hope"]),
              gap("We ___ it doesn't rain tomorrow.", "Esperamos que não chova amanhã.", "hope", ["wish"]),
              gap("I ___ you all the best.", "Desejo a você tudo de bom.", "wish", ["hope"]),
            ],
            builds: [
              build("I hope you feel better soon.", "Espero que você melhore logo.", ["wish"]),
              build("We wish you a happy new year.", "Desejamos a você um feliz ano novo.", ["hope"]),
            ],
          },
          {
            id: "if_only",
            name: { en: "If only…", pt: "Se ao menos…" },
            words: [w("if only", "se ao menos"), w("would rather", "preferiria"), w("instead", "em vez disso"), w("answer", "resposta")],
            gaps: [
              gap("If ___ I knew the answer!", "Se ao menos eu soubesse a resposta!", "only", ["just", "so"]),
              gap("If only it ___ Friday!", "Se ao menos fosse sexta-feira!", "were", ["is", "will be"]),
              gap("I'd rather ___ at home tonight.", "Eu preferiria ficar em casa hoje à noite.", "stay", ["staying", "to stay"]),
            ],
            builds: [
              build("If only I had more money!", "Se ao menos eu tivesse mais dinheiro!", ["have"]),
              build("I'd rather go to the beach.", "Eu preferiria ir à praia.", ["going"]),
            ],
          },
        ],
      },
    ],
  },
  {
    name: { en: "Section 8: Speaking your mind", pt: "Seção 8: Dizendo o que pensa" },
    level: "B2",
    units: [
      {
        name: { en: "Unit 45: Risks and rules", pt: "Unidade 45: Riscos e regras" },
        lessons: [
          {
            id: "risk_words",
            name: { en: "Safety first", pt: "Segurança em primeiro lugar" },
            words: [w("risk", "risco"), w("danger", "perigo"), w("safety", "segurança"), w("warning", "aviso"), w("rule", "regra"), w("take a risk", "arriscar-se")],
            builds: [
              build("It's not worth the risk.", "Não vale o risco.", ["worthy"]),
              build("Safety comes first.", "A segurança vem em primeiro lugar.", ["come"]),
            ],
          },
          {
            id: "obligations",
            name: { en: "Have to, don't have to", pt: "Ter que, não precisar" },
            words: [w("helmet", "capacete"), w("required", "obrigatório"), w("optional", "opcional"), w("employee", "funcionário")],
            gaps: [
              gap("You ___ to wear a helmet here.", "Você tem que usar capacete aqui.", "have", ["must", "should"]),
              gap("You don't ___ to come if you're busy.", "Você não precisa vir se estiver ocupado.", "have", ["must", "should"]),
              gap("You ___ bring anything. We have food.", "Você não precisa trazer nada. Temos comida.", "needn't", ["don't need", "mustn't"]),
              gap("Visitors ___ not touch the paintings.", "Os visitantes não devem tocar nas pinturas.", "must", ["have", "don't"]),
            ],
            builds: [
              build("You don't have to pay.", "Você não precisa pagar.", ["mustn't"]),
              build("Employees must wear a helmet.", "Os funcionários devem usar capacete.", ["have"]),
            ],
          },
          {
            id: "should_have",
            name: { en: "I should have…", pt: "Eu deveria ter…" },
            words: [w("regret", "arrepender-se"), w("earlier", "mais cedo"), w("harder", "com mais afinco"), w("advice", "conselho")],
            gaps: [
              gap("You should have ___ me.", "Você deveria ter me contado.", "told", ["tell", "telling"]),
              gap("I shouldn't ___ eaten so much.", "Eu não deveria ter comido tanto.", "have", ["had", "has"]),
              gap("We should have ___ earlier.", "A gente deveria ter saído mais cedo.", "left", ["leave", "leaving"]),
            ],
            builds: [
              build("I should have studied harder.", "Eu deveria ter estudado mais.", ["study"]),
              build("You shouldn't have taken that risk.", "Você não deveria ter corrido esse risco.", ["took"]),
            ],
          },
          {
            id: "supposed_to",
            name: { en: "We're supposed to…", pt: "A gente deveria…" },
            words: [w("supposed to", "deveria"), w("expected", "esperado"), w("permission", "permissão"), w("on purpose", "de propósito")],
            gaps: [
              gap("We're ___ to be there at eight.", "A gente deveria estar lá às oito.", "supposed", ["suppose", "supposing"]),
              gap("You're not supposed ___ smoke here.", "Não é permitido fumar aqui.", "to", ["for", "of"]),
              gap("The bus was supposed to ___ at six.", "O ônibus era para chegar às seis.", "arrive", ["arrives", "arrived"]),
            ],
            builds: [
              build("What are we supposed to do?", "O que a gente deveria fazer?", ["suppose"]),
              build("He was supposed to call me.", "Ele era para ter me ligado.", ["calls"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 46: The good old days", pt: "Unidade 46: Os bons tempos" },
        lessons: [
          {
            id: "nostalgia_words",
            name: { en: "Growing up", pt: "Crescendo" },
            words: [
              w("nostalgic", "nostálgico"),
              w("the good old days", "os bons tempos"),
              w("back then", "naquela época"),
              w("grow up", "crescer"),
              w("childhood", "infância"),
            ],
            builds: [
              build("I grew up in a small town.", "Eu cresci numa cidade pequena.", ["grow"]),
              build("Those were the good old days.", "Aqueles eram os bons tempos.", ["was"]),
            ],
          },
          {
            id: "would_past",
            name: { en: "We would play outside", pt: "A gente brincava lá fora" },
            words: [w("fishing", "pescar"), w("stories", "histórias"), w("spend", "passar (tempo)"), w("outside", "lá fora")],
            gaps: [
              gap("Every summer, we ___ go to the beach.", "Todo verão, a gente ia à praia.", "would", ["will", "are"]),
              gap("My grandmother would ___ us stories.", "Minha avó nos contava histórias.", "tell", ["told", "telling"]),
              gap("We would ___ outside until dark.", "A gente brincava lá fora até escurecer.", "play", ["played", "playing"]),
            ],
            builds: [
              build("We would spend hours talking.", "Nós passávamos horas conversando.", ["spent"]),
              build("My father would take us fishing.", "Meu pai nos levava para pescar.", ["took"]),
            ],
          },
          {
            id: "be_used_to",
            name: { en: "I'm used to it", pt: "Estou acostumado" },
            words: [w("get used to", "acostumar-se"), w("used to", "costumava"), w("adapt", "adaptar-se"), w("new life", "nova vida")],
            gaps: [
              gap("I'm used to ___ up early.", "Estou acostumado a acordar cedo.", "waking", ["wake", "woke"]),
              gap("I used ___ live in Recife.", "Eu morava em Recife.", "to", ["for", "of"]),
              gap("She isn't used to ___ alone.", "Ela não está acostumada a morar sozinha.", "living", ["live", "lived"]),
              gap("I got used ___ the noise.", "Eu me acostumei com o barulho.", "to", ["for", "with"]),
            ],
            builds: [
              build("I'm used to working at night.", "Estou acostumado a trabalhar à noite.", ["work"]),
              build("I used to hate vegetables.", "Eu odiava legumes.", ["hating"]),
            ],
          },
          {
            id: "back_then",
            name: { en: "I miss being a kid", pt: "Sinto falta de ser criança" },
            words: [w("simpler", "mais simples"), w("kid", "criança"), w("toy", "brinquedo"), w("miss", "sentir falta de")],
            gaps: [
              gap("I miss ___ a kid.", "Sinto falta de ser criança.", "being", ["be", "been"]),
              gap("Things were different ___ then.", "As coisas eram diferentes naquela época.", "back", ["before", "past"]),
              gap("I remember ___ to that school.", "Eu me lembro de ir àquela escola.", "going", ["go", "went"]),
            ],
            builds: [
              build("I miss playing in the street.", "Sinto falta de brincar na rua.", ["play"]),
              build("Things were simpler back then.", "As coisas eram mais simples naquela época.", ["simple"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 47: Motivation and goals", pt: "Unidade 47: Motivação e metas" },
        lessons: [
          {
            id: "motivation_words",
            name: { en: "Don't give up!", pt: "Não desista!" },
            words: [
              w("motivation", "motivação"),
              w("effort", "esforço"),
              w("progress", "progresso"),
              w("discipline", "disciplina"),
              w("habit", "hábito"),
              w("give up", "desistir"),
              w("succeed", "ter sucesso"),
            ],
            builds: [
              build("Don't give up!", "Não desista!", ["gives"]),
              build("Small habits make a big difference.", "Pequenos hábitos fazem uma grande diferença.", ["do"]),
            ],
          },
          {
            id: "gerund_infinitive",
            name: { en: "Decide to, keep trying", pt: "Decidir, continuar tentando" },
            words: [w("decide", "decidir"), w("keep", "continuar"), w("manage", "conseguir"), w("practice", "praticar")],
            gaps: [
              gap("I decided ___ learn Spanish.", "Eu decidi aprender espanhol.", "to", ["for", "of"]),
              gap("Keep ___!", "Continue tentando!", "trying", ["try", "to try"]),
              gap("She gave up ___.", "Ela parou de fumar.", "smoking", ["smoke", "to smoke"]),
              gap("I'm thinking about ___ a new course.", "Estou pensando em fazer um curso novo.", "taking", ["take", "to take"]),
            ],
            builds: [
              build("I decided to change my habits.", "Eu decidi mudar meus hábitos.", ["changing"]),
              build("He keeps practicing every day.", "Ele continua praticando todo dia.", ["practice"]),
            ],
          },
          {
            id: "so_that",
            name: { en: "So that I can…", pt: "Para que eu possa…" },
            words: [w("in order to", "a fim de"), w("improve", "melhorar"), w("pass", "passar (na prova)"), w("write down", "anotar")],
            gaps: [
              gap("I study every day so ___ I can pass the exam.", "Eu estudo todo dia para poder passar na prova.", "that", ["what", "than"]),
              gap("I saved money ___ buy a car.", "Eu guardei dinheiro para comprar um carro.", "to", ["for", "so"]),
              gap("Write it down ___ you don't forget.", "Anote para não esquecer.", "so", ["for", "to"]),
            ],
            builds: [
              build("I wake up early so that I can exercise.", "Eu acordo cedo para poder me exercitar.", ["for"]),
              build("She practices a lot in order to improve.", "Ela pratica muito para melhorar.", ["for"]),
            ],
          },
          {
            id: "despite",
            name: { en: "Despite the rain", pt: "Apesar da chuva" },
            words: [w("although", "embora"), w("despite", "apesar de"), w("even though", "mesmo que"), w("keep going", "seguir em frente")],
            gaps: [
              gap("___ the rain, we finished the race.", "Apesar da chuva, terminamos a corrida.", "Despite", ["Although", "Even"]),
              gap("___ she was tired, she kept going.", "Embora estivesse cansada, ela seguiu em frente.", "Although", ["Despite", "However"]),
              gap("He won despite ___ injured.", "Ele ganhou apesar de estar machucado.", "being", ["be", "was"]),
            ],
            builds: [
              build("Although it was hard, I didn't give up.", "Embora fosse difícil, eu não desisti.", ["Despite"]),
              build("Despite the problems, we kept going.", "Apesar dos problemas, seguimos em frente.", ["Although"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 48: Rumors and gossip", pt: "Unidade 48: Boatos e fofocas" },
        lessons: [
          {
            id: "gossip_words",
            name: { en: "Did you hear?", pt: "Você ficou sabendo?" },
            words: [w("gossip", "fofoca"), w("rumor", "boato"), w("secret", "segredo"), w("spread", "espalhar"), w("nosy", "intrometido")],
            builds: [
              build("Did you hear the news about Ana?", "Você ficou sabendo da novidade sobre a Ana?", ["heard"]),
              build("Don't tell anyone, it's a secret.", "Não conta para ninguém, é segredo.", ["nobody"]),
            ],
          },
          {
            id: "apparently",
            name: { en: "Apparently…", pt: "Aparentemente…" },
            words: [w("apparently", "aparentemente"), w("supposedly", "supostamente"), w("they say", "dizem"), w("true", "verdade")],
            gaps: [
              gap("___, they broke up.", "Aparentemente, eles terminaram.", "Apparently", ["Apparent", "Appear"]),
              gap("He is said ___ be very rich.", "Dizem que ele é muito rico.", "to", ["for", "of"]),
              gap("They are believed to ___ married.", "Acredita-se que eles sejam casados.", "be", ["being", "been"]),
            ],
            builds: [
              build("She is said to be moving abroad.", "Dizem que ela vai se mudar para o exterior.", ["says"]),
              build("I heard that they're getting married.", "Ouvi dizer que eles vão se casar.", ["hear"]),
            ],
          },
          {
            id: "report_verbs",
            name: { en: "He denied it", pt: "Ele negou" },
            words: [w("deny", "negar"), w("admit", "admitir"), w("claim", "afirmar"), w("refuse", "recusar-se")],
            gaps: [
              gap("He denied ___ the money.", "Ele negou ter pegado o dinheiro.", "taking", ["take", "to take"]),
              gap("She admitted ___ the secret.", "Ela admitiu ter contado o segredo.", "telling", ["tell", "to tell"]),
              gap("She refused ___ answer.", "Ela se recusou a responder.", "to", ["for", "of"]),
            ],
            builds: [
              build("He denied telling anyone.", "Ele negou ter contado para alguém.", ["tell"]),
              build("She admitted that she was wrong.", "Ela admitiu que estava errada.", ["admits"]),
            ],
          },
          {
            id: "tag_questions",
            name: { en: "…didn't you?", pt: "…né?" },
            gaps: [
              gap("You heard about it, ___ you?", "Você ficou sabendo, né?", "didn't", ["don't", "weren't"]),
              gap("She isn't coming, ___ she?", "Ela não vem, né?", "is", ["does", "isn't"]),
              gap("They've met before, ___ they?", "Eles já se conheciam, né?", "haven't", ["didn't", "aren't"]),
              gap("It's true, ___ it?", "É verdade, né?", "isn't", ["is", "doesn't"]),
            ],
            builds: [
              build("You know her, don't you?", "Você a conhece, né?", ["aren't"]),
              build("He's lying, isn't he?", "Ele está mentindo, né?", ["doesn't"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 49: Telling what happened", pt: "Unidade 49: Contando o que aconteceu" },
        lessons: [
          {
            id: "narrative_tenses",
            name: { en: "I was reading when…", pt: "Eu estava lendo quando…" },
            words: [w("while", "enquanto"), w("meanwhile", "enquanto isso"), w("eventually", "no fim"), w("at first", "no começo")],
            gaps: [
              gap("I ___ dinner when the phone rang.", "Eu estava jantando quando o telefone tocou.", "was having", ["have had", "am having"]),
              gap("When I got home, my sister ___ already left.", "Quando cheguei em casa, minha irmã já tinha saído.", "had", ["has", "was"]),
              gap("While we were walking, it ___ to rain.", "Enquanto andávamos, começou a chover.", "started", ["has started", "starts"]),
            ],
            builds: [
              build("I was reading when the lights went out.", "Eu estava lendo quando as luzes se apagaram.", ["read"]),
              build("By the time we arrived, the party had ended.", "Quando chegamos, a festa já tinha acabado.", ["has"]),
            ],
          },
          {
            id: "time_linkers",
            name: { en: "As soon as, until, during", pt: "Assim que, até que, durante" },
            words: [w("as soon as", "assim que"), w("until", "até que"), w("during", "durante"), w("afterwards", "depois")],
            gaps: [
              gap("___ soon as I saw her, I smiled.", "Assim que a vi, sorri.", "As", ["So", "When"]),
              gap("I waited ___ he arrived.", "Esperei até que ele chegasse.", "until", ["while", "during"]),
              gap("I fell asleep ___ the movie.", "Eu dormi durante o filme.", "during", ["while", "until"]),
              gap("___ I was cooking, he set the table.", "Enquanto eu cozinhava, ele pôs a mesa.", "While", ["During", "Until"]),
            ],
            builds: [
              build("As soon as I got home, I called you.", "Assim que cheguei em casa, eu te liguei.", ["When"]),
              build("We talked during the whole trip.", "Nós conversamos durante a viagem toda.", ["while"]),
            ],
          },
          {
            id: "third_conditional",
            name: { en: "If I had known…", pt: "Se eu soubesse…" },
            gaps: [
              gap("If I had known, I ___ have told you.", "Se eu soubesse, teria te contado.", "would", ["will", "had"]),
              gap("If we had left earlier, we wouldn't have ___ the train.", "Se tivéssemos saído mais cedo, não teríamos perdido o trem.", "missed", ["miss", "missing"]),
              gap("If she ___ studied, she would have passed.", "Se ela tivesse estudado, teria passado.", "had", ["has", "would"]),
            ],
            builds: [
              build("If I had known, I would have come.", "Se eu soubesse, teria vindo.", ["will"]),
              build("We would have won if he hadn't been injured.", "Teríamos ganhado se ele não tivesse se machucado.", ["will"]),
            ],
          },
          {
            id: "had_been_doing",
            name: { en: "We had been walking for hours", pt: "Estávamos andando havia horas" },
            words: [w("exhausted", "exausto"), w("soaked", "encharcado"), w("out of breath", "sem fôlego"), w("all day", "o dia todo")],
            gaps: [
              gap("I had been ___ for an hour when she arrived.", "Eu estava esperando havia uma hora quando ela chegou.", "waiting", ["wait", "waited"]),
              gap("They ___ been dating for years before they got married.", "Eles namoravam havia anos antes de se casar.", "had", ["have", "has"]),
              gap("She was tired because she had ___ working all day.", "Ela estava cansada porque tinha trabalhado o dia todo.", "been", ["be", "being"]),
            ],
            builds: [
              build("We had been walking for hours.", "Nós estávamos andando havia horas.", ["have"]),
              build("He had been living there since 2010.", "Ele morava lá desde 2010.", ["has"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 50: The story of music", pt: "Unidade 50: A história da música" },
        lessons: [
          {
            id: "music_words",
            name: { en: "Making music", pt: "Fazendo música" },
            words: [
              w("composer", "compositor"),
              w("orchestra", "orquestra"),
              w("band", "banda"),
              w("lyrics", "letra"),
              w("melody", "melodia"),
              w("record", "gravar"),
              w("hit", "sucesso"),
            ],
            builds: [
              build("This song was a big hit.", "Esta música foi um grande sucesso.", ["hits"]),
              build("She writes her own lyrics.", "Ela escreve as próprias letras.", ["write"]),
            ],
          },
          {
            id: "music_passive",
            name: { en: "It was composed by…", pt: "Foi composta por…" },
            words: [w("symphony", "sinfonia"), w("compose", "compor"), w("records", "discos"), w("sell", "vender")],
            gaps: [
              gap("This symphony was ___ by Beethoven.", "Esta sinfonia foi composta por Beethoven.", "composed", ["compose", "composing"]),
              gap("The album was ___ in London.", "O disco foi gravado em Londres.", "recorded", ["record", "recording"]),
              gap("Samba ___ born in Brazil.", "O samba nasceu no Brasil.", "was", ["were", "is"]),
            ],
            builds: [
              build("The song was written in one night.", "A música foi escrita em uma noite.", ["wrote"]),
              build("Their records were sold all over the world.", "Os discos deles foram vendidos no mundo todo.", ["sell"]),
            ],
          },
          {
            id: "non_defining",
            name: { en: "Jobim, who wrote it…", pt: "Jobim, que a escreveu…" },
            gaps: [
              gap("Tom Jobim, ___ wrote this song, was from Rio.", "Tom Jobim, que escreveu esta música, era do Rio.", "who", ["which", "what"]),
              gap("Bossa nova, ___ started in the 1950s, is still popular.", "A bossa nova, que começou nos anos 1950, ainda é popular.", "which", ["who", "what"]),
              gap("Rio, ___ samba is everywhere, is a musical city.", "O Rio, onde o samba está em todo lugar, é uma cidade musical.", "where", ["which", "who"]),
            ],
            builds: [
              build("My father, who loves jazz, plays the piano.", "Meu pai, que ama jazz, toca piano.", ["which"]),
              build("This guitar, which is very old, was my grandfather's.", "Este violão, que é muito antigo, era do meu avô.", ["who"]),
            ],
          },
          {
            id: "music_eras",
            name: { en: "In the sixties", pt: "Nos anos sessenta" },
            words: [w("genre", "gênero"), w("legend", "lenda"), w("influence", "influência"), w("originate", "originar-se")],
            gaps: [
              gap("Rock became popular ___ the 1950s.", "O rock ficou popular nos anos 1950.", "in", ["on", "at"]),
              gap("Jazz originated ___ New Orleans.", "O jazz surgiu em Nova Orleans.", "in", ["from", "at"]),
              gap("In the ___, disco music was everywhere.", "Nos anos setenta, a música disco estava em todo lugar.", "seventies", ["seventy", "seventieth"]),
            ],
            builds: [
              build("Rock and roll started in the United States.", "O rock começou nos Estados Unidos.", ["start"]),
              build("Many singers were influenced by the Beatles.", "Muitos cantores foram influenciados pelos Beatles.", ["influence"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 51: Disagreeing politely", pt: "Unidade 51: Discordando com educação" },
        lessons: [
          {
            id: "disagree_politely",
            name: { en: "I see your point, but…", pt: "Entendo, mas…" },
            words: [
              w("I see your point", "entendo o seu ponto"),
              w("I'm not so sure", "não tenho tanta certeza"),
              w("exactly", "exatamente"),
              w("fair enough", "justo"),
            ],
            gaps: [
              gap("I'm afraid I don't ___ with you.", "Infelizmente, não concordo com você.", "agree", ["agreed", "agreement"]),
              gap("I ___ disagree.", "Eu discordo totalmente.", "totally", ["total", "totals"]),
            ],
            builds: [
              build("I see your point, but I don't agree.", "Entendo o seu ponto, mas não concordo.", ["agreeing"]),
              build("I'm not sure that's true.", "Não tenho certeza se isso é verdade.", ["really"]),
            ],
          },
          {
            id: "however",
            name: { en: "However, on the contrary", pt: "No entanto, pelo contrário" },
            words: [w("however", "no entanto"), w("whereas", "enquanto que"), w("on the contrary", "pelo contrário"), w("nevertheless", "mesmo assim")],
            gaps: [
              gap("It's cheap. ___, it's not very good.", "É barato. No entanto, não é muito bom.", "However", ["Although", "Despite"]),
              gap("I like cities, ___ my sister prefers the countryside.", "Eu gosto de cidades, enquanto a minha irmã prefere o campo.", "whereas", ["despite", "unless"]),
              gap("It wasn't boring. ___ the contrary, it was great.", "Não foi chato. Pelo contrário, foi ótimo.", "On", ["In", "At"]),
            ],
            builds: [
              build("However, there is another problem.", "No entanto, há outro problema.", ["Although"]),
              build("On the other hand, it is expensive.", "Por outro lado, é caro.", ["In"]),
            ],
          },
          {
            id: "to_be_honest",
            name: { en: "To be honest…", pt: "Para ser sincero…" },
            words: [w("to be honest", "para ser sincero"), w("actually", "na verdade"), w("in fact", "de fato"), w("personally", "pessoalmente")],
            gaps: [
              gap("To be ___, I didn't like it.", "Para ser sincero, eu não gostei.", "honest", ["honesty", "honestly"]),
              gap("___, I think you're right.", "Na verdade, acho que você tem razão.", "Actually", ["Actual", "Act"]),
            ],
            builds: [
              build("To be honest, I prefer the old one.", "Para ser sincero, eu prefiro o antigo.", ["honestly"]),
              build("Personally, I don't think it's a good idea.", "Pessoalmente, não acho que seja uma boa ideia.", ["Person"]),
            ],
          },
          {
            id: "although",
            name: { en: "Even though…", pt: "Mesmo que…" },
            words: [w("apologize", "pedir desculpas"), w("doubt", "dúvida"), w("compromise", "acordo"), w("argue", "discutir")],
            gaps: [
              gap("___ I understand you, I can't agree.", "Embora eu te entenda, não posso concordar.", "Although", ["Despite", "However"]),
              gap("Even ___ it's expensive, it's worth it.", "Mesmo sendo caro, vale a pena.", "though", ["although", "however"]),
              gap("We went out ___ the rain.", "Nós saímos apesar da chuva.", "in spite of", ["although", "even"]),
            ],
            builds: [
              build("Even though he was wrong, he didn't apologize.", "Mesmo estando errado, ele não pediu desculpas.", ["Despite"]),
              build("I agree, although I have some doubts.", "Concordo, embora tenha algumas dúvidas.", ["despite"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 52: Planning ahead", pt: "Unidade 52: Planejando com antecedência" },
        lessons: [
          {
            id: "planning_words",
            name: { en: "Making a plan", pt: "Fazendo um plano" },
            words: [
              w("timeline", "cronograma"),
              w("budget", "orçamento"),
              w("step", "etapa"),
              w("resources", "recursos"),
              w("organize", "organizar"),
              w("backup plan", "plano B"),
            ],
            builds: [
              build("We need to stay within budget.", "Precisamos ficar dentro do orçamento.", ["inside"]),
              build("Let's make a plan step by step.", "Vamos fazer um plano passo a passo.", ["do"]),
            ],
          },
          {
            id: "future_perfect",
            name: { en: "We will have finished", pt: "Já teremos terminado" },
            words: [w("by Friday", "até sexta"), w("graduate", "formar-se"), w("end of the month", "fim do mês"), w("by then", "até lá")],
            gaps: [
              gap("By Friday, we will ___ finished the project.", "Até sexta, já teremos terminado o projeto.", "have", ["had", "has"]),
              gap("By next year, I'll have ___ enough money.", "Até o ano que vem, já terei guardado dinheiro suficiente.", "saved", ["save", "saving"]),
              gap("Will you have ___ by six?", "Você já vai ter terminado até as seis?", "finished", ["finish", "finishing"]),
            ],
            builds: [
              build("By the end of the month, we will have moved.", "Até o fim do mês, já teremos nos mudado.", ["moving"]),
              build("I will have graduated by then.", "Até lá eu já terei me formado.", ["graduate"]),
            ],
          },
          {
            id: "present_for_future",
            name: { en: "The train leaves at eight", pt: "O trem sai às oito" },
            words: [w("arrangement", "compromisso"), w("timetable", "quadro de horários"), w("depart", "partir"), w("tomorrow morning", "amanhã de manhã")],
            gaps: [
              gap("The train ___ at eight tomorrow.", "O trem sai às oito amanhã.", "leaves", ["is leave", "leaving"]),
              gap("We're ___ dinner with them on Saturday.", "Vamos jantar com eles no sábado.", "having", ["have", "had"]),
              gap("What time ___ the meeting start?", "A que horas começa a reunião?", "does", ["is", "do"]),
            ],
            builds: [
              build("I'm meeting my boss tomorrow morning.", "Vou me reunir com meu chefe amanhã de manhã.", ["meet"]),
              build("The flight leaves at noon.", "O voo sai ao meio-dia.", ["leave"]),
            ],
          },
          {
            id: "in_case",
            name: { en: "Just in case", pt: "Por garantia" },
            words: [w("just in case", "por garantia"), w("copy", "cópia"), w("spare", "reserva"), w("prepared", "preparado")],
            gaps: [
              gap("Take an umbrella in ___ it rains.", "Leve um guarda-chuva, caso chova.", "case", ["cases", "fact"]),
              gap("Bring some cash, ___ case the card doesn't work.", "Traga dinheiro, caso o cartão não funcione.", "in", ["on", "at"]),
            ],
            builds: [
              build("Save a copy in case something goes wrong.", "Salve uma cópia caso algo dê errado.", ["go"]),
              build("Let's have a backup plan just in case.", "Vamos ter um plano B, só por garantia.", ["cases"]),
            ],
          },
        ],
      },
      {
        name: { en: "Unit 53: Drawing conclusions", pt: "Unidade 53: Tirando conclusões" },
        lessons: [
          {
            id: "must_be",
            name: { en: "It must be…", pt: "Deve ser…" },
            words: [w("impossible", "impossível"), w("certain", "certo"), w("possible", "possível"), w("obvious", "óbvio")],
            gaps: [
              gap("She ___ be at home. The lights are on.", "Ela deve estar em casa. As luzes estão acesas.", "must", ["can't", "mustn't"]),
              gap("That ___ be true! It's impossible.", "Isso não pode ser verdade! É impossível.", "can't", ["must", "mustn't"]),
              gap("He ___ be at work, but I'm not sure.", "Talvez ele esteja no trabalho, mas não tenho certeza.", "might", ["must", "can't"]),
              gap("You must ___ tired after the trip.", "Você deve estar cansado depois da viagem.", "be", ["being", "are"]),
            ],
            builds: [
              build("It must be very expensive.", "Deve ser muito caro.", ["can't"]),
              build("He can't be serious!", "Ele não pode estar falando sério!", ["must"]),
            ],
          },
          {
            id: "must_have",
            name: { en: "She must have missed it", pt: "Ela deve ter perdido" },
            words: [w("clue", "pista"), w("guess", "palpite"), w("explanation", "explicação"), w("mystery", "mistério")],
            gaps: [
              gap("She must have ___ the bus.", "Ela deve ter perdido o ônibus.", "missed", ["miss", "missing"]),
              gap("They can't have ___ already.", "Eles não podem já ter saído.", "left", ["leave", "leaving"]),
              gap("He ___ have forgotten.", "Ele deve ter esquecido.", "must", ["can't", "mustn't"]),
            ],
            builds: [
              build("You must have been very tired.", "Você deve ter ficado muito cansado.", ["was"]),
              build("Someone must have taken my keys.", "Alguém deve ter pegado as minhas chaves.", ["took"]),
            ],
          },
          {
            id: "it_seems",
            name: { en: "It seems that…", pt: "Parece que…" },
            words: [w("seem", "parecer"), w("appear", "aparentar"), w("upset", "chateado"), w("it looks like", "parece que")],
            gaps: [
              gap("It ___ that nobody is home.", "Parece que não tem ninguém em casa.", "seems", ["seem", "seeming"]),
              gap("She ___ to be upset.", "Ela parece estar chateada.", "seems", ["seem", "seeming"]),
              gap("He appears ___ be lost.", "Ele parece estar perdido.", "to", ["for", "of"]),
            ],
            builds: [
              build("It looks like it's going to rain.", "Parece que vai chover.", ["seems"]),
              build("They seem to know each other.", "Eles parecem se conhecer.", ["seems"]),
            ],
          },
          {
            id: "conclusions",
            name: { en: "Therefore, as a result", pt: "Portanto, como resultado" },
            words: [
              w("therefore", "portanto"),
              w("that's why", "é por isso que"),
              w("as a result", "como resultado"),
              w("in conclusion", "em conclusão"),
              w("consequently", "consequentemente"),
            ],
            gaps: [
              gap("It was raining. ___, the game was cancelled.", "Estava chovendo. Portanto, o jogo foi cancelado.", "Therefore", ["Because", "Although"]),
              gap("He didn't study. That's ___ he failed.", "Ele não estudou. É por isso que ele foi reprovado.", "why", ["because", "what"]),
            ],
            builds: [
              build("In conclusion, the plan worked.", "Em conclusão, o plano funcionou.", ["work"]),
              build("As a result, prices went up.", "Como resultado, os preços subiram.", ["go"]),
            ],
          },
        ],
      },
    ],
  },
];
