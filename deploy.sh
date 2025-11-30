
# REMARK: 
# From Git Bash, enter "sh deploy.sh"  to run sh file.
# e.g $ sh deploy.sh, press enter.


echo "Switching to branch master ..."
echo ""
echo ""

git checkout master

echo "Start Building the App now..., thru npm run build ..."

#npm run build --prefix ./client/
npm run build ./ 

echo "Deploying build files to VPS SERVER"
echo ""
echo ""


#scp -r ./client/build/* root@62.72.29.245:/var/www/lockheedhr.com/

echo "Start copying the App to VPS Server ..."
#scp -r ./build/* root@62.72.29.245:/var/www/hrconnect-uprising/client/build
scp -r ./build/* root@62.72.29.245:/var/www/hrconnect-uprising
scp -r ./src/server/index.js root@62.72.29.245:/var/www/hrconnect-uprising

#scp -r ./package.json root@62.72.29.245:/var/www/hrconnect-uprising
#scp -r ./.env root@62.72.29.245:/var/www/hrconnect-uprising
scp -r ./package.json .env root@62.72.29.245:/var/www/hrconnect-uprising


#scp -r ./server/index.js root@62.72.29.245:/var/www/lockheedhr.com/server


#alternative method of copying to vps server
#sftp root@62.72.29.245:22 << EOF
#  get ./client/build/* root@62.72.29.245:22/var/www/lockheedhr.com/client/build
#  get ./server/index.js root@62.72.29.245:22/var/www/lockheedhr.com/client
#  get ./server/index.js root@62.72.29.245:22/var/www/lockheedhr.com/server
#EOF


echo ""
echo ""
echo "Well Done !!!"



