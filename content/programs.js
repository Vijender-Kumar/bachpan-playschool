// MODULE 3: PROGRAMS. Confirm ages and wording for each level.
import { site } from '../config/site.js';
const s = site.name;
const make = (slug, name, color, age, kicker, intro, what, dev, learn, activities, faqs) => ({ slug, name, color, age, kicker, intro, what, dev, learn, activities, faqs });

export const programs = [
  make('playgroup', 'Playgroup', '#c4550c', '2-3 years', 'A gentle first step', `Starting school is a big moment. Our Playgroup makes it a soft landing, with short days, familiar routines and plenty of cuddles.`,
    ['Playgroup is a child\'s first experience of being part of a group. There are no formal lessons. Children move between guided and free play, songs, sensory trays and stories.', 'Over the year they learn to separate happily from parents, follow simple routines and enjoy the company of others.'],
    [['bulb', 'Thinking & Senses', 'Matching, filling, pouring and peekaboo games wake up attention and memory.'], ['chat', 'Language', 'Rhymes, picture talk and daily chatter grow vocabulary quickly.'], ['heart', 'Social & Emotional', 'Children practise sharing, waiting and asking for help.'], ['star', 'Movement', 'Climbing, rolling, scribbling and stacking build strong bodies and hands.']],
    ['Settle into a daily routine', 'Say simple needs aloud', 'Name common colours and shapes', 'Play alongside and with others', 'Hold a crayon and make marks', 'Tidy up after playing'],
    [['music', 'Songs & Stories', 'Puppets, action rhymes and big picture books.'], ['leaf', 'Sensory Play', 'Sand, water, dough and textures to explore.'], ['star', 'Outdoor Time', 'Ride-ons, balls and soft-play climbing.']],
    [['Does my child need to be toilet trained?', 'No. Our caregivers will work with you on a comfortable plan.'], ['How long is the day?', 'Timings vary by branch. Please ask your nearest school.']]),
  make('nursery', 'Nursery', '#2b7b76', '3-4 years', 'Curious minds at work', 'Nursery children ask why, how and what if. We give them the materials, time and words to find out.',
    ['Nursery builds on play with a little more structure. Children explore sounds, numbers and the world around them through themes and projects.', 'Group activities become longer, friendships deepen and independence grows.'],
    [['bulb', 'Thinking', 'Sorting, sequencing and simple experiments.'], ['people', 'Social Skills', 'Team games and shared projects.'], ['heart', 'Emotions', 'Naming feelings and calming strategies.'], ['book', 'School Readiness', 'Listening, following steps and finishing a task.']],
    ['Recognise letter sounds', 'Count and compare small groups', 'Retell a short story', 'Use scissors and glue safely', 'Take turns in a game', 'Dress and eat independently'],
    [['book', 'Story Corner', 'Children act out and invent their own tales.'], ['pen', 'Art & Craft', 'Painting, collage and clay to express ideas.'], ['star', 'Active Play', 'Obstacle courses, dance and garden time.']],
    [['Is Playgroup required before Nursery?', 'No. Children can join Nursery directly.'], ['Will there be homework?', 'No written homework. We share simple ideas to enjoy at home.']]),
  make('lkg', 'LKG', '#4a6fa5', '4-5 years', 'Building confident learners', 'In Lower Kindergarten, play meets purpose. Children begin reading, writing and working with numbers through games and real objects.',
    ['LKG introduces early literacy and numeracy step by step, always starting with something children can touch or do.', 'Children plan, discuss and present their work, gaining the confidence to speak up.'],
    [['book', 'Early Literacy', 'Blending sounds and reading first words.'], ['chart', 'Numbers', 'Counting, patterns and simple adding with objects.'], ['people', 'Teamwork', 'Small group projects with shared roles.'], ['pen', 'Fine Motor', 'Pencil control, threading and building.']],
    ['Read simple three-letter words', 'Write letters and numbers', 'Add with everyday objects', 'Speak in full sentences', 'Work with a partner', 'Look after belongings'],
    [['puzzle', 'Maths Lab', 'Hands-on games with blocks, beads and scales.'], ['robot', 'Robot Time', 'First steps in cause, effect and direction.'], ['music', 'Music & Drama', 'Rhythm, movement and small performances.']],
    [['My child is new to school. Is LKG a good start?', 'Yes. Teachers assess gently and help new joiners catch up.'], ['Which languages are taught?', 'This varies by branch. Please ask your nearest school.']]),
  make('ukg', 'UKG', '#33749c', '5-6 years', 'Ready for big school', 'Upper Kindergarten prepares children for Grade 1 with skills, stamina and a love of learning that lasts.',
    ['UKG strengthens reading, writing and number work while protecting time for play, art and questions.', 'Children learn to manage their own tasks, solve disagreements and share ideas with a group.'],
    [['book', 'Reading & Writing', 'Short sentences, stories and journals.'], ['bulb', 'Reasoning', 'Word problems, puzzles and simple science.'], ['heart', 'Self-Management', 'Planning, patience and responsibility.'], ['chat', 'Communication', 'Show-and-tell, discussion and presentation.']],
    ['Read short passages', 'Write simple sentences', 'Add and subtract within 20', 'Tell the time to the hour', 'Present to the class', 'Complete tasks independently'],
    [['bulb', 'Little Scientists', 'Safe experiments with water, light and plants.'], ['book', 'Reading Club', 'Choosing, sharing and talking about books.'], ['star', 'Sports & Games', 'Rules, teamwork and fair play.']],
    [['Does UKG prepare children for any board?', 'The skills covered support a smooth move to Grade 1 in any board.'], ['Do you help with Grade 1 admission?', 'Your branch can share progress reports and guidance.']]),
];
export const whyUs = [['leaf', 'Thoughtful Curriculum', 'Age-appropriate goals with room for each child.'], ['puzzle', 'Learning by Doing', 'Real materials before worksheets.'], ['screen', 'Engaging Tools', 'Concept rooms and smart learning aids.'], ['people', 'Caring Teachers', 'Trained, patient and attentive.'], ['shield', 'Safe Spaces', 'Child-safe rooms and secure entry.'], ['chat', 'Open Communication', 'Regular updates and parent meetings.']];
export { s as schoolName };
