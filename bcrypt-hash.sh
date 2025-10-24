node -e "
const bcrypt = require('bcrypt');
const pin = '315470';
const hash = bcrypt.hashSync(pin, 12);
console.log('ADMIN_PIN_HASH=' + hash);
"
