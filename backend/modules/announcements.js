const { announcements } = require('./dataLoader');

function getAnnouncements() {
  return announcements.slice();
}

module.exports = {
  getAnnouncements
};
