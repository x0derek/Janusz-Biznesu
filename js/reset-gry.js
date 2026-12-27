import { wyczyscZapisLokalny, wyczyscZapisSerwerowy } from './zapis.js';

export async function resetujGre() {
    await wyczyscZapisSerwerowy();
    wyczyscZapisLokalny();
    window.location.reload();
}
